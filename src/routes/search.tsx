import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ListMusic, Search as SearchIcon, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { DemoNotice, PageHeader } from "@/components/player/PageHeader";
import { usePlayer } from "@/components/player/PlayerProvider";
import { TrackRow } from "@/components/player/TrackRow";
import { DEMO_TRACKS } from "@/lib/music/demo";
import type { Playlist } from "@/lib/music/types";
import { playlistTracks, searchPlaylists, searchTracks } from "@/lib/music/youtube";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>): { q?: string; tab?: string } => {
    const q = search["q"];
    const tab = search["tab"];
    return {
      ...(typeof q === "string" && q ? { q } : {}),
      ...(typeof tab === "string" && tab ? { tab } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "Buscar — Vosmece Music" },
      { name: "description", content: "Busque músicas, álbuns e playlists do YouTube." },
      { property: "og:title", content: "Buscar — Vosmece Music" },
      { property: "og:description", content: "Busque músicas, álbuns e playlists do YouTube." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { q = "", tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const { apiKey, playTrack, setPanel } = usePlayer();
  const [text, setText] = useState(q);
  const [opening, setOpening] = useState<string | null>(null);
  const showPlaylists = tab === "playlists" && Boolean(apiKey);

  useEffect(() => setText(q), [q]);

  useEffect(() => {
    const trimmed = text.trim();
    if (trimmed === q) return;
    const id = window.setTimeout(() => {
      void navigate({
        to: ".",
        search: (prev) => {
          const { q: _q, ...rest } = prev;
          return trimmed ? { ...rest, q: trimmed } : rest;
        },
        replace: true,
      });
    }, 450);
    return () => window.clearTimeout(id);
  }, [text, q, navigate]);

  const songs = useQuery({
    queryKey: ["search", "tracks", q, apiKey],
    queryFn: () => searchTracks(q, apiKey),
    enabled: Boolean(apiKey && q) && !showPlaylists,
    staleTime: 1000 * 60 * 10,
    retry: false,
  });
  const playlists = useQuery({
    queryKey: ["search", "playlists", q, apiKey],
    queryFn: () => searchPlaylists(q, apiKey),
    enabled: Boolean(apiKey && q) && showPlaylists,
    staleTime: 1000 * 60 * 10,
    retry: false,
  });

  const needle = q.toLowerCase();
  const demoResults = DEMO_TRACKS.filter(
    (t) => t.title.toLowerCase().includes(needle) || t.artist.toLowerCase().includes(needle),
  );
  const tracks = apiKey ? (q ? (songs.data ?? []) : DEMO_TRACKS) : demoResults;
  const active = showPlaylists ? playlists : songs;

  const openPlaylist = async (playlist: Playlist) => {
    setOpening(playlist.id);
    try {
      const items = await queryClient.fetchQuery({
        queryKey: ["playlist", playlist.id, apiKey],
        queryFn: () => playlistTracks(playlist.id, apiKey),
        staleTime: 1000 * 60 * 10,
      });
      const first = items[0];
      if (!first) {
        toast.error("Esta playlist não tem músicas disponíveis.");
        return;
      }
      playTrack(first, items);
      setPanel("queue");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível abrir a playlist.");
    } finally {
      setOpening(null);
    }
  };

  const setTab = (next: "playlists" | undefined) =>
    void navigate({
      to: ".",
      search: (prev) => {
        const { tab: _tab, ...rest } = prev;
        return next ? { ...rest, tab: next } : rest;
      },
      replace: true,
    });

  return (
    <main className="space-y-5 px-4 pb-48">
      <PageHeader eyebrow="Encontre" title="Buscar" />

      <div className="glass flex items-center gap-3 rounded-full px-5">
        <SearchIcon className="size-5 shrink-0 text-muted-foreground" />
        <input
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Músicas, artistas, álbuns…"
          aria-label="Buscar músicas"
          className="h-13 min-w-0 flex-1 bg-transparent text-base outline-hidden placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
        />
        {text ? (
          <button
            type="button"
            onClick={() => setText("")}
            aria-label="Limpar busca"
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </div>

      <DemoNotice />

      {apiKey ? (
        <div className="flex gap-2" role="tablist" aria-label="Tipo de resultado">
          {(
            [
              { id: undefined, label: "Músicas" },
              { id: "playlists", label: "Álbuns e playlists" },
            ] as const
          ).map(({ id, label }) => {
            const selected = (id === "playlists") === showPlaylists;
            return (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setTab(id)}
                className={cn(
                  "cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition",
                  selected ? "bg-foreground text-background" : "glass",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      ) : null}

      {active.isError ? (
        <p className="text-sm text-destructive">
          {active.error instanceof Error ? active.error.message : "Algo deu errado."}
        </p>
      ) : null}
      {active.isLoading ? <p className="text-sm text-muted-foreground">Buscando…</p> : null}

      {showPlaylists ? (
        <section aria-label="Álbuns e playlists" className="grid grid-cols-2 gap-x-3 gap-y-5">
          {!q ? (
            <p className="col-span-2 text-sm text-muted-foreground">
              Digite algo para buscar álbuns e playlists.
            </p>
          ) : null}
          {(playlists.data ?? []).map((playlist) => (
            <button
              key={playlist.id}
              type="button"
              disabled={opening !== null}
              onClick={() => void openPlaylist(playlist)}
              aria-label={`Tocar a playlist ${playlist.title}`}
              className="min-w-0 cursor-pointer text-left transition active:scale-95 disabled:opacity-60"
            >
              <span className="relative block">
                <img
                  src={playlist.thumbnail}
                  alt=""
                  loading="lazy"
                  className="aspect-square w-full rounded-3xl object-cover"
                />
                <span className="glass absolute right-2 bottom-2 grid size-9 place-items-center rounded-full">
                  <ListMusic className="size-4" />
                </span>
              </span>
              <span className="mt-2 block truncate text-sm font-medium">
                {opening === playlist.id ? "Abrindo…" : playlist.title}
              </span>
              <span className="eyebrow block truncate text-[0.5625rem] text-muted-foreground">
                {playlist.owner}
              </span>
            </button>
          ))}
        </section>
      ) : (
        <section aria-label="Músicas" className="space-y-1">
          {!active.isLoading && !active.isError && tracks.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {apiKey
                ? "Nenhuma música encontrada."
                : "Nada encontrado nas músicas de demonstração."}
            </p>
          ) : null}
          {tracks.map((track) => (
            <TrackRow key={track.id} track={track} list={tracks} />
          ))}
        </section>
      )}
    </main>
  );
}
