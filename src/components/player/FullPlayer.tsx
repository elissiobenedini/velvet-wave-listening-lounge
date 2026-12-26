import * as SliderPrimitive from "@radix-ui/react-slider";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronDown,
  Heart,
  ListMusic,
  MicVocal,
  Pause,
  Play,
  Shuffle,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { useEffect, useState } from "react";

import { fetchLyrics } from "@/lib/music/lyrics";
import { formatTime } from "@/lib/music/queue";
import { cn } from "@/lib/utils";

import { Cover } from "./Cover";
import { GlassButton } from "./GlassButton";
import { usePlayer, useProgress } from "./PlayerProvider";

function ProgressBar() {
  const { seek } = usePlayer();
  const { time, duration } = useProgress();
  const [dragging, setDragging] = useState<number | null>(null);
  const value = dragging ?? time;
  const max = duration > 0 ? duration : 1;

  return (
    <div>
      <SliderPrimitive.Root
        value={[Math.min(value, max)]}
        max={max}
        step={1}
        disabled={duration <= 0}
        onValueChange={(v) => setDragging(v[0] ?? 0)}
        onValueCommit={(v) => {
          seek(v[0] ?? 0);
          setDragging(null);
        }}
        className="relative flex h-5 w-full touch-none items-center select-none"
      >
        <SliderPrimitive.Track className="relative h-[3px] grow overflow-hidden rounded-full bg-foreground/20">
          <SliderPrimitive.Range className="absolute h-full bg-foreground" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          aria-label="Posição da música"
          className="block size-3 cursor-grab rounded-full bg-foreground shadow-md outline-hidden transition-transform focus-visible:scale-150 active:scale-150"
        />
      </SliderPrimitive.Root>
      <div className="mt-1 flex justify-between text-[0.6875rem] tabular-nums text-muted-foreground">
        <span>{formatTime(value)}</span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
}

function Lyrics() {
  const { current } = usePlayer();
  const { data, isPending, isError } = useQuery({
    queryKey: ["lyrics", current.id],
    queryFn: () => fetchLyrics(current),
    staleTime: Infinity,
    retry: false,
  });

  return (
    <div className="glass no-scrollbar h-full overflow-y-auto rounded-3xl p-6">
      <p className="eyebrow mb-4 text-muted-foreground">Letra</p>
      {isPending ? (
        <p className="text-muted-foreground">Procurando a letra…</p>
      ) : isError || !data ? (
        <p className="text-muted-foreground">
          Não encontramos a letra desta música. Tente outra faixa.
        </p>
      ) : (
        <p className="font-display text-lg leading-relaxed font-medium whitespace-pre-line">
          {data}
        </p>
      )}
    </div>
  );
}

export function FullPlayer() {
  const {
    current,
    isPlaying,
    shuffle,
    fullOpen,
    lyricsOpen,
    toggle,
    next,
    prev,
    toggleShuffle,
    toggleLike,
    isLiked,
    setFullOpen,
    setLyricsOpen,
    setPanel,
  } = usePlayer();

  useEffect(() => {
    if (!fullOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [fullOpen, setFullOpen]);

  if (!fullOpen) return null;
  const liked = isLiked(current.id);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Player"
      className="fixed inset-0 z-50 overflow-hidden bg-background duration-300 animate-in slide-in-from-bottom"
    >
      <Cover
        track={current}
        large
        className="absolute inset-0 size-full scale-125 opacity-55 blur-3xl"
      />
      <div className="absolute inset-0 bg-linear-to-b from-background/30 via-background/60 to-background" />

      <div className="relative mx-auto flex h-full max-w-lg flex-col px-6 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <header className="flex items-center justify-between">
          <GlassButton label="Fechar player" onClick={() => setFullOpen(false)}>
            <ChevronDown />
          </GlassButton>
          <p className="eyebrow text-muted-foreground">Tocando agora</p>
          <GlassButton label="Ver fila" onClick={() => setPanel("queue")}>
            <ListMusic />
          </GlassButton>
        </header>

        <div className="my-6 min-h-0 flex-1">
          {lyricsOpen ? (
            <Lyrics />
          ) : (
            <div className="grid h-full place-items-center">
              <Cover
                track={current}
                large
                priority
                className="aspect-square max-h-full w-full max-w-sm rounded-3xl shadow-(--shadow-float)"
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <div className="min-w-0">
            <h2 className="truncate text-2xl font-semibold">{current.title}</h2>
            <p className="eyebrow mt-1.5 truncate text-muted-foreground">{current.artist}</p>
          </div>
          <GlassButton
            label={liked ? "Remover das curtidas" : "Curtir"}
            active={liked}
            onClick={() => toggleLike(current)}
          >
            <Heart className={cn(liked && "fill-current")} />
          </GlassButton>
        </div>

        <div className="mt-5">
          <ProgressBar />
        </div>

        <div className="mt-3 flex items-center justify-between">
          <button
            type="button"
            onClick={toggleShuffle}
            aria-label="Modo aleatório"
            aria-pressed={shuffle}
            className={cn(
              "grid size-11 cursor-pointer place-items-center rounded-full text-muted-foreground transition active:scale-90",
              shuffle && "text-primary",
            )}
          >
            <Shuffle className="size-5" />
          </button>
          <button
            type="button"
            onClick={prev}
            aria-label="Música anterior"
            className="grid size-12 cursor-pointer place-items-center rounded-full transition active:scale-90"
          >
            <SkipBack className="size-7 fill-current" />
          </button>
          <button
            type="button"
            onClick={toggle}
            aria-label={isPlaying ? "Pausar" : "Tocar"}
            className="grid size-18 cursor-pointer place-items-center rounded-full bg-foreground text-background shadow-(--shadow-float) transition active:scale-90"
          >
            {isPlaying ? (
              <Pause className="size-7 fill-current" />
            ) : (
              <Play className="size-7 translate-x-0.5 fill-current" />
            )}
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Próxima música"
            className="grid size-12 cursor-pointer place-items-center rounded-full transition active:scale-90"
          >
            <SkipForward className="size-7 fill-current" />
          </button>
          <button
            type="button"
            onClick={() => setLyricsOpen(!lyricsOpen)}
            aria-label="Letra"
            aria-pressed={lyricsOpen}
            className={cn(
              "grid size-11 cursor-pointer place-items-center rounded-full text-muted-foreground transition active:scale-90",
              lyricsOpen && "text-primary",
            )}
          >
            <MicVocal className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
