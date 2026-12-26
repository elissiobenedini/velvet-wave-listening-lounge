import { createFileRoute } from "@tanstack/react-router";
import { KeyRound, Smartphone } from "lucide-react";

import { PageHeader } from "@/components/player/PageHeader";
import { usePlayer } from "@/components/player/PlayerProvider";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Perfil — Vosmece Music" },
      { name: "description", content: "Seus números, sua chave do YouTube e como instalar o app." },
      { property: "og:title", content: "Perfil — Vosmece Music" },
      {
        property: "og:description",
        content: "Seus números, sua chave do YouTube e como instalar o app.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { liked, history, queue, apiKey, setSettingsOpen } = usePlayer();
  const stats = [
    { label: "Curtidas", value: liked.length },
    { label: "Ouvidas", value: history.length },
    { label: "Na fila", value: queue.length },
  ];

  return (
    <main className="space-y-5 px-4 pb-48">
      <PageHeader eyebrow="Você" title="Perfil" />

      <section className="card-rose flex items-center gap-4 rounded-3xl p-5">
        <img src="/favicon.svg" alt="" className="size-16 shrink-0 rounded-full" />
        <div className="min-w-0">
          <h2 className="truncate text-xl font-semibold">Ouvinte Vosmece</h2>
          <p className="eyebrow mt-1 text-foreground/70">
            {apiKey ? "Catálogo completo" : "Modo demonstração"}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-3 gap-3" aria-label="Seus números">
        {stats.map((stat) => (
          <div key={stat.label} className="glass rounded-3xl p-4 text-center">
            <p className="font-display text-3xl font-semibold tabular-nums">{stat.value}</p>
            <p className="eyebrow mt-1 text-[0.5625rem] text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </section>

      <section className="card-clay rounded-3xl p-5">
        <KeyRound className="size-6" />
        <h2 className="mt-3 text-xl font-semibold">Chave do YouTube</h2>
        <p className="mt-1 text-sm leading-relaxed text-foreground/75">
          {apiKey
            ? "Sua chave está salva neste aparelho. A busca usa o catálogo completo do YouTube."
            : "Cole sua chave da YouTube Data API v3 para buscar qualquer música, álbum ou playlist."}
        </p>
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className="mt-4 cursor-pointer rounded-full bg-foreground px-5 py-2.5 text-sm font-semibold text-background transition active:scale-95"
        >
          {apiKey ? "Trocar chave" : "Adicionar chave"}
        </button>
      </section>

      <section className="card-plum rounded-3xl p-5">
        <Smartphone className="size-6" />
        <h2 className="mt-3 text-xl font-semibold">Instalar no celular</h2>
        <p className="mt-1 text-sm leading-relaxed text-foreground/75">
          No iPhone, abra no Safari, toque em Compartilhar e depois em “Adicionar à Tela de Início”.
          No Android, abra o menu do Chrome e toque em “Instalar app”.
        </p>
      </section>
    </main>
  );
}
