import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Cover } from "@/components/player/Cover";
import { DemoNotice, PageHeader } from "@/components/player/PageHeader";
import { usePlayer } from "@/components/player/PlayerProvider";
import { DEMO_TRACKS, GENRES } from "@/lib/music/demo";
import { trendingTracks } from "@/lib/music/youtube";

export const Route = createFileRoute("/explore")({
  head: () => ({
    meta: [
      { title: "Explorar — Vosmece Music" },
      { name: "description", content: "Veja as músicas em alta e explore por gênero." },
      { property: "og:title", content: "Explorar — Vosmece Music" },
      { property: "og:description", content: "Veja as músicas em alta e explore por gênero." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Explore,
});

function Explore() {
  const { apiKey, playTrack } = usePlayer();
  const trending = useQuery({
    queryKey: ["trending", apiKey],
    queryFn: () => trendingTracks(apiKey),
    enabled: Boolean(apiKey),
    staleTime: 1000 * 60 * 30,
    retry: false,
  });
  // A chave fica só no navegador, então a busca acontece depois que a página abre.
  const tracks = trending.data ?? DEMO_TRACKS;

  return (
    <main className="space-y-6 px-4 pb-48">
      <PageHeader eyebrow="Descubra" title="Explorar" />
      <DemoNotice />

      <section aria-labelledby="genres">
        <h2 id="genres" className="eyebrow text-muted-foreground">
          Gêneros
        </h2>
        <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">
          {GENRES.map((genre) => (
            <Link
              key={genre}
              to="/search"
              search={{ q: genre }}
              className="glass shrink-0 rounded-full px-4 py-2 text-sm font-medium transition active:scale-95"
            >
              {genre}
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="trending">
        <h2 id="trending" className="text-xl font-semibold">
          {apiKey ? "Em alta no Brasil" : "Seleção de demonstração"}
        </h2>
        {trending.isError ? (
          <p className="mt-2 text-sm text-destructive">
            {trending.error instanceof Error ? trending.error.message : "Algo deu errado."}
          </p>
        ) : null}
        {trending.isLoading ? (
          <p className="mt-3 text-sm text-muted-foreground">Carregando as músicas em alta…</p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5">
            {tracks.map((track) => (
              <button
                key={track.id}
                type="button"
                onClick={() => playTrack(track, tracks)}
                aria-label={`Tocar ${track.title}, ${track.artist}`}
                className="min-w-0 cursor-pointer text-left transition active:scale-95"
              >
                <Cover track={track} className="aspect-square w-full rounded-3xl" />
                <span className="mt-2 block truncate text-sm font-medium">{track.title}</span>
                <span className="eyebrow block truncate text-[0.5625rem] text-muted-foreground">
                  {track.artist}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
