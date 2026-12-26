import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

import { DEMO_TRACKS, hiResThumb } from "@/lib/music/demo";
import { nextIndex, prevIndex } from "@/lib/music/queue";
import type { Track } from "@/lib/music/types";

interface YTPlayer {
  loadVideoById(id: string): void;
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  getCurrentTime(): number;
  getDuration(): number;
  destroy(): void;
}

declare global {
  interface Window {
    YT?: { Player: new (el: HTMLElement, options: unknown) => YTPlayer };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export type Panel = "queue" | "history" | null;

interface PlayerContextValue {
  queue: Track[];
  index: number;
  current: Track;
  isPlaying: boolean;
  hasStarted: boolean;
  shuffle: boolean;
  liked: Track[];
  history: Track[];
  apiKey: string;
  fullOpen: boolean;
  lyricsOpen: boolean;
  settingsOpen: boolean;
  panel: Panel;
  playTrack: (track: Track, list?: Track[]) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  seek: (seconds: number) => void;
  toggleShuffle: () => void;
  addToQueue: (track: Track) => void;
  toggleLike: (track: Track) => void;
  isLiked: (id: string) => boolean;
  clearHistory: () => void;
  setApiKey: (key: string) => void;
  setFullOpen: (open: boolean) => void;
  setLyricsOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setPanel: (panel: Panel) => void;
}

interface Progress {
  time: number;
  duration: number;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);
const ProgressContext = createContext<Progress>({ time: 0, duration: 0 });

const KEYS = {
  apiKey: "vosmece.youtubeApiKey",
  liked: "vosmece.liked",
  history: "vosmece.history",
  shuffle: "vosmece.shuffle",
} as const;

function readTracks(key: string): Track[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as Track[]) : [];
  } catch {
    return [];
  }
}

const FIRST_TRACK = DEMO_TRACKS[0] as Track;

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<Track[]>(DEMO_TRACKS);
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [liked, setLiked] = useState<Track[]>([]);
  const [history, setHistory] = useState<Track[]>([]);
  const [apiKey, setApiKeyState] = useState("");
  const [fullOpen, setFullOpen] = useState(false);
  const [lyricsOpen, setLyricsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [progress, setProgress] = useState<Progress>({ time: 0, duration: 0 });
  const [loaded, setLoaded] = useState(false);

  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const readyRef = useRef(false);
  const pendingRef = useRef<string | null>(null);
  const queueRef = useRef<Track[]>(DEMO_TRACKS);
  const indexRef = useRef(0);
  const shuffleRef = useRef(false);
  const errorsRef = useRef(0);
  const nextRef = useRef<() => void>(() => {});

  const current = queue[index] ?? FIRST_TRACK;

  // Preferências salvas neste aparelho.
  useEffect(() => {
    setLiked(readTracks(KEYS.liked));
    setHistory(readTracks(KEYS.history));
    setApiKeyState(localStorage.getItem(KEYS.apiKey) ?? "");
    const sh = localStorage.getItem(KEYS.shuffle) === "1";
    shuffleRef.current = sh;
    setShuffle(sh);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(KEYS.liked, JSON.stringify(liked));
    localStorage.setItem(KEYS.history, JSON.stringify(history));
    localStorage.setItem(KEYS.shuffle, shuffle ? "1" : "0");
  }, [loaded, liked, history, shuffle]);

  const start = useCallback((track: Track) => {
    setHasStarted(true);
    setProgress({ time: 0, duration: 0 });
    setHistory((prev) => [track, ...prev.filter((t) => t.id !== track.id)].slice(0, 50));
    if (readyRef.current && playerRef.current) {
      playerRef.current.loadVideoById(track.id);
    } else {
      pendingRef.current = track.id;
    }
  }, []);

  const goTo = useCallback(
    (list: Track[], i: number) => {
      const track = list[i];
      if (!track) return;
      queueRef.current = list;
      indexRef.current = i;
      setQueue(list);
      setIndex(i);
      start(track);
    },
    [start],
  );

  const playTrack = useCallback(
    (track: Track, list?: Track[]) => {
      errorsRef.current = 0;
      let target = list ?? queueRef.current;
      if (!target.some((t) => t.id === track.id)) target = [...target, track];
      goTo(
        target,
        target.findIndex((t) => t.id === track.id),
      );
    },
    [goTo],
  );

  const next = useCallback(() => {
    const list = queueRef.current;
    goTo(list, nextIndex(list.length, indexRef.current, shuffleRef.current));
  }, [goTo]);
  nextRef.current = next;

  const prev = useCallback(() => {
    const player = playerRef.current;
    if (readyRef.current && player && player.getCurrentTime() > 3) {
      player.seekTo(0, true);
      setProgress((p) => ({ ...p, time: 0 }));
      return;
    }
    const list = queueRef.current;
    goTo(list, prevIndex(list.length, indexRef.current));
  }, [goTo]);

  const toggle = useCallback(() => {
    const player = playerRef.current;
    if (!readyRef.current || !player) {
      const track = queueRef.current[indexRef.current];
      if (track) start(track);
      return;
    }
    if (isPlaying) {
      player.pauseVideo();
    } else {
      if (!hasStarted) {
        const track = queueRef.current[indexRef.current];
        if (track) start(track);
        return;
      }
      player.playVideo();
    }
  }, [isPlaying, hasStarted, start]);

  const seek = useCallback((seconds: number) => {
    if (readyRef.current) playerRef.current?.seekTo(seconds, true);
    setProgress((p) => ({ ...p, time: seconds }));
  }, []);

  const toggleShuffle = useCallback(() => {
    setShuffle((s) => {
      shuffleRef.current = !s;
      return !s;
    });
  }, []);

  const addToQueue = useCallback((track: Track) => {
    if (queueRef.current.some((t) => t.id === track.id)) {
      toast("Essa música já está na fila");
      return;
    }
    const list = [...queueRef.current, track];
    queueRef.current = list;
    setQueue(list);
    toast.success("Adicionada à fila");
  }, []);

  const toggleLike = useCallback((track: Track) => {
    setLiked((prevLiked) =>
      prevLiked.some((t) => t.id === track.id)
        ? prevLiked.filter((t) => t.id !== track.id)
        : [track, ...prevLiked],
    );
  }, []);

  const isLiked = useCallback((id: string) => liked.some((t) => t.id === id), [liked]);
  const clearHistory = useCallback(() => setHistory([]), []);

  const setApiKey = useCallback((key: string) => {
    const trimmed = key.trim();
    setApiKeyState(trimmed);
    if (trimmed) localStorage.setItem(KEYS.apiKey, trimmed);
    else localStorage.removeItem(KEYS.apiKey);
  }, []);

  // Player do YouTube (IFrame API), criado uma única vez.
  useEffect(() => {
    let cancelled = false;
    const create = () => {
      if (cancelled || !hostRef.current || !window.YT?.Player || playerRef.current) return;
      const el = document.createElement("div");
      hostRef.current.appendChild(el);
      playerRef.current = new window.YT.Player(el, {
        width: "200",
        height: "200",
        playerVars: { playsinline: 1, controls: 0, rel: 0, origin: window.location.origin },
        events: {
          onReady: () => {
            readyRef.current = true;
            if (pendingRef.current) {
              playerRef.current?.loadVideoById(pendingRef.current);
              pendingRef.current = null;
            }
          },
          onStateChange: (event: { data: number }) => {
            if (event.data === 1) {
              errorsRef.current = 0;
              setIsPlaying(true);
            } else if (event.data === 2) {
              setIsPlaying(false);
            } else if (event.data === 0) {
              setIsPlaying(false);
              nextRef.current();
            }
          },
          onError: () => {
            errorsRef.current += 1;
            setIsPlaying(false);
            if (errorsRef.current <= 3 && queueRef.current.length > 1) {
              toast.error("Esta faixa não pode ser tocada aqui. Pulando para a próxima.");
              nextRef.current();
            } else {
              toast.error("Não foi possível tocar esta faixa.");
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      create();
    } else {
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previous?.();
        create();
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        document.head.appendChild(script);
      }
    }
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const tick = () => {
      const player = playerRef.current;
      if (!player) return;
      setProgress({ time: player.getCurrentTime() || 0, duration: player.getDuration() || 0 });
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [isPlaying, current.id]);

  // Controles na tela de bloqueio e nos fones.
  useEffect(() => {
    if (!hasStarted || !("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: current.title,
      artist: current.artist,
      artwork: [{ src: hiResThumb(current.id), sizes: "1280x720", type: "image/jpeg" }],
    });
    navigator.mediaSession.setActionHandler("nexttrack", () => nextRef.current());
    navigator.mediaSession.setActionHandler("previoustrack", prev);
    navigator.mediaSession.setActionHandler("play", () => playerRef.current?.playVideo());
    navigator.mediaSession.setActionHandler("pause", () => playerRef.current?.pauseVideo());
  }, [current, hasStarted, prev]);

  const value = useMemo<PlayerContextValue>(
    () => ({
      queue,
      index,
      current,
      isPlaying,
      hasStarted,
      shuffle,
      liked,
      history,
      apiKey,
      fullOpen,
      lyricsOpen,
      settingsOpen,
      panel,
      playTrack,
      toggle,
      next,
      prev,
      seek,
      toggleShuffle,
      addToQueue,
      toggleLike,
      isLiked,
      clearHistory,
      setApiKey,
      setFullOpen,
      setLyricsOpen,
      setSettingsOpen,
      setPanel,
    }),
    [
      queue,
      index,
      current,
      isPlaying,
      hasStarted,
      shuffle,
      liked,
      history,
      apiKey,
      fullOpen,
      lyricsOpen,
      settingsOpen,
      panel,
      playTrack,
      toggle,
      next,
      prev,
      seek,
      toggleShuffle,
      addToQueue,
      toggleLike,
      isLiked,
      clearHistory,
      setApiKey,
    ],
  );

  return (
    <PlayerContext.Provider value={value}>
      <ProgressContext.Provider value={progress}>
        {children}
        <div
          ref={hostRef}
          aria-hidden
          className="pointer-events-none fixed bottom-0 left-0 -z-10 size-[200px] opacity-0"
        />
      </ProgressContext.Provider>
    </PlayerContext.Provider>
  );
}

export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer precisa estar dentro de PlayerProvider");
  return ctx;
}

export function useProgress(): Progress {
  return useContext(ProgressContext);
}
