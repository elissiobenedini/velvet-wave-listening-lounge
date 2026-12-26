import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Compass,
  Heart,
  History,
  House,
  Library,
  ListPlus,
  Menu,
  MicVocal,
  MoreVertical,
  Pause,
  Play,
  Search,
  Settings,
  User,
} from "lucide-react";
import { useState } from "react";

import { Cover } from "@/components/player/Cover";
import { GlassButton } from "@/components/player/GlassButton";
import { usePlayer } from "@/components/player/PlayerProvider";
import { TrackRow } from "@/components/player/TrackRow";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { DEMO_TRACKS } from "@/lib/music/demo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Vosmece Music — seu player de música" },
      {
        name: "description",
        content:
          "Ouça músicas, álbuns e playlists do YouTube em um player escuro e imersivo, instalável no celular.",
      },
      { property: "og:title", content: "Vosmece Music — seu player de música" },
      {
        property: "og:description",
        content: "Player de música escuro e imersivo com o catálogo do YouTube.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const pill =
  "inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition active:scale-95";

function Home() {
  const {
    current,
    queue,
    index,
    isPlaying,
    hasStarted,
    liked,
    toggle,
    playTrack,
    toggleLike,
    isLiked,
    addToQueue,
    setFullOpen,
    setLyricsOpen,
    setPanel,
    setSettingsOpen,
    clearHistory,
  } = usePlayer();
  const [menuOpen, setMenuOpen] = useState(false);

  const currentLiked = isLiked(current.id);
  const upNext = [...queue.slice(index + 1), ...queue.slice(0, index)].slice(0, 3);
  const discoveries = DEMO_TRACKS.filter((t) => t.id !== current.id).slice(4, 12);

  return (
    <main className="pb-48">
      <section className="relative h-[62svh] min-h-[420px] overflow-hidden">
        <Cover track={current} large priority className="absolute inset-0 size-full" />
        <div className="hero-fade absolute inset-0" />

        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))]">
          <GlassButton label="Menu" onClick={() => setMenuOpen(true)}>
            <Menu />
          </GlassButton>
          <Link
            to="/profile"
            aria-label="Perfil"
            className="glass grid size-12 place-items-center rounded-full p-1 transition active:scale-90"
          >
            <img src="/favicon.svg" alt="" className="size-full rounded-full" />
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <GlassButton label="Opções">
                <MoreVertical />
              </GlassButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-52 rounded-2xl p-2">
              <DropdownMenuItem className="rounded-xl py-2.5" onSelect={() => setSettingsOpen(true)}>
                <Settings /> Configurações
              </DropdownMenuItem>
              <DropdownMenuItem className="rounded-xl py-2.5" onSelect={() => setPanel("queue")}>
                <ListPlus /> Ver fila
              </DropdownMenuItem>
              <DropdownMenuItem className="rounded-xl py-2.5" onSelect={clearHistory}>
                <History /> Limpar histórico
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="absolute top-1/2 right-4 flex -translate-y-1/2 flex-col gap-3">
          <GlassButton
            label={currentLiked ? "Remover das curtidas" : "Curtir"}
            active={currentLiked}
            onClick={() => toggleLike(current)}
          >
            <Heart className={cn(currentLiked && "fill-current")} />
          </GlassButton>
          <GlassButton label="Adicionar à fila" onClick={() => addToQueue(current)}>
            <ListPlus />
          </GlassButton>
          <GlassButton
            label="Letra"
            onClick={() => {
              setLyricsOpen(true);
              setFullOpen(true);
            }}
          >
            <MicVocal />
          </GlassButton>
          <GlassButton label="Histórico" onClick={() => setPanel("history")}>
            <History />
          </GlassButton>
        </div>

        <div className="absolute inset-x-0 bottom-0 px-5 pb-2">
          <p className="eyebrow text-primary">{hasStarted ? "Tocando agora" : "Em destaque"}</p>
          <h1 className="mt-2 line-clamp-2 pr-14 text-[2.5rem] leading-[1.05] font-semibold tracking-tight text-balance">
            {current.title}
          </h1>
          <p className="eyebrow mt-3 truncate text-foreground/80">{current.artist}</p>
          <div className="mt-5 flex items-center gap-2">
            <button
              type="button"
              onClick={toggle}
              className={cn(pill, "bg-foreground text-background")}
            >
              {isPlaying ? (
                <Pause className="size-4 fill-current" />
              ) : (
                <Play className="size-4 fill-current" />
              )}
              {isPlaying ? "Pausar" : "Tocar"}
            </button>
            <button
              type="button"
              onClick={() => {
                setLyricsOpen(false);
                setFullOpen(true);
              }}
              className={cn(pill, "glass")}
            >
              Abrir player
            </button>
          </div>
        </div>
      </section>

      <div className="space-y-4 px-4 pt-6">
        <section className="card-rose rounded-3xl p-5" aria-labelledby="up-next">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="eyebrow text-foreground/70">Fila</p>
              <h2 id="up-next" className="mt-1 text-xl font-semibold">
                Tocar a seguir
              </h2>
            </div>
            <button type="button" onClick={() => setPanel("queue")} className={cn(pill, "glass")}>
              Ver fila
            </button>
          </div>
          <div className="mt-3 space-y-1">
            {upNext.map((track) => (
              <TrackRow key={track.id} track={track} list={queue} />
            ))}
          </div>
        </section>

        <section className="card-clay rounded-3xl py-5" aria-labelledby="discoveries">
          <div className="flex items-center justify-between gap-3 px-5">
            <div className="min-w-0">
              <p className="eyebrow text-foreground/70">Para você</p>
              <h2 id="discoveries" className="mt-1 text-xl font-semibold">
                Descobertas
              </h2>
            </div>
            <Link to="/explore" className={cn(pill, "glass")}>
              Explorar
            </Link>
          </div>
          <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto px-5">
            {discoveries.map((track) => (
              <button
                key={track.id}
                type="button"
                onClick={() => playTrack(track, DEMO_TRACKS)}
                aria-label={`Tocar ${track.title}, ${track.artist}`}
                className="w-32 shrink-0 cursor-pointer text-left transition active:scale-95"
              >
                <Cover track={track} className="aspect-square w-full rounded-2xl" />
                <span className="mt-2 block truncate text-sm font-medium">{track.title}</span>
                <span className="eyebrow block truncate text-[0.5625rem] text-foreground/70">
                  {track.artist}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="card-plum rounded-3xl p-5" aria-labelledby="liked">
          <p className="eyebrow text-foreground/70">Sua coleção</p>
          <h2 id="liked" className="mt-1 text-xl font-semibold">
            Músicas curtidas
          </h2>
          <p className="mt-1 text-sm text-foreground/75">
            {liked.length === 0
              ? "Toque no coração para guardar suas favoritas aqui."
              : liked.length === 1
                ? "1 música guardada"
                : `${liked.length} músicas guardadas`}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {liked[0] ? (
              <button
                type="button"
                onClick={() => liked[0] && playTrack(liked[0], liked)}
                className={cn(pill, "bg-foreground text-background")}
              >
                <Play className="size-4 fill-current" /> Ouvir agora
              </button>
            ) : null}
            <Link to="/library" className={cn(pill, "glass")}>
              Abrir biblioteca
            </Link>
          </div>
        </section>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="border-glass-border bg-card">
          <SheetTitle className="font-display text-2xl">Vosmece Music</SheetTitle>
          <SheetDescription className="eyebrow mt-1">Seu player de música</SheetDescription>
          <nav className="mt-8 flex flex-col gap-1" aria-label="Menu">
            {(
              [
                { to: "/", label: "Início", icon: House },
                { to: "/explore", label: "Explorar", icon: Compass },
                { to: "/search", label: "Buscar", icon: Search },
                { to: "/library", label: "Biblioteca", icon: Library },
                { to: "/profile", label: "Perfil", icon: User },
              ] as const
            ).map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 rounded-2xl px-3 py-3 font-medium transition hover:bg-glass"
              >
                <Icon className="size-5 text-muted-foreground" /> {label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setSettingsOpen(true);
              }}
              className="flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-3 text-left font-medium transition hover:bg-glass"
            >
              <Settings className="size-5 text-muted-foreground" /> Configurações
            </button>
          </nav>
        </SheetContent>
      </Sheet>
    </main>
  );
}
