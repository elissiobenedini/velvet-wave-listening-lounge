import { createFileRoute } from "@tanstack/react-router";
import { Play } from "lucide-react";

import { PageHeader } from "@/components/player/PageHeader";
import { usePlayer } from "@/components/player/PlayerProvider";
import { TrackRow } from "@/components/player/TrackRow";

export const Route = createFileRoute("/library")({
  head: () => ({
    meta: [
      { title: "Biblioteca — Vosmece Music" },
      { name: "description", content: "Suas músicas curtidas e o que você ouviu por último." },
      { property: "og:title", content: "Biblioteca — Vosmece Music" },
      {
        property: "og:description",
        content: "Suas músicas curtidas e o que você ouviu por último.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LibraryPage,
});

function LibraryPage() {
  const { liked, history, playTrack, clearHistory } = usePlayer();

  return (
    <main className="space-y-5 px-4 pb-48">
      <PageHeader eyebrow="Sua coleção" title="Biblioteca" />

      <section className="card-plum rounded-3xl p-5" aria-labelledby="lib-liked">
        <div className="flex items-center justify-between gap-3">
          <h2 id="lib-liked" className="text-xl font-semibold">
            Músicas curtidas
          </h2>
          {liked[0] ? (
            <button
              type="button"
              onClick={() => liked[0] && playTrack(liked[0], liked)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background transition active:scale-95"
            >
              <Play className="size-4 fill-current" /> Tocar tudo
            </button>
          ) : null}
        </div>
        <div className="mt-3 space-y-1">
          {liked.length === 0 ? (
            <p className="text-sm text-foreground/75">
              Toque no coração de uma música para guardá-la aqui.
            </p>
          ) : (
            liked.map((track) => <TrackRow key={track.id} track={track} list={liked} />)
          )}
        </div>
      </section>

      <section className="card-rose rounded-3xl p-5" aria-labelledby="lib-history">
        <div className="flex items-center justify-between gap-3">
          <h2 id="lib-history" className="text-xl font-semibold">
            Ouvidas recentemente
          </h2>
          {history.length > 0 ? (
            <button
              type="button"
              onClick={clearHistory}
              className="glass cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition active:scale-95"
            >
              Limpar
            </button>
          ) : null}
        </div>
        <div className="mt-3 space-y-1">
          {history.length === 0 ? (
            <p className="text-sm text-foreground/75">O que você ouvir aparece aqui.</p>
          ) : (
            history.map((track) => <TrackRow key={track.id} track={track} />)
          )}
        </div>
      </section>
    </main>
  );
}
