import { Link } from "@tanstack/react-router";
import { Compass, House, Library, Plus, SkipForward, Pause, Play, User } from "lucide-react";

import { Cover } from "./Cover";
import { usePlayer, useProgress } from "./PlayerProvider";

const itemClass =
  "grid size-12 place-items-center rounded-full text-muted-foreground transition hover:text-foreground data-[status=active]:bg-glass data-[status=active]:text-foreground [&_svg]:size-5";

function MiniPlayer() {
  const { current, isPlaying, hasStarted, toggle, next, setFullOpen } = usePlayer();
  const { time, duration } = useProgress();
  if (!hasStarted) return null;
  const pct = duration > 0 ? Math.min(100, (time / duration) * 100) : 0;

  return (
    <div className="glass-strong relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 overflow-hidden rounded-full p-1.5 pr-2">
      <button
        type="button"
        onClick={() => setFullOpen(true)}
        aria-label="Abrir player completo"
        className="flex min-w-0 cursor-pointer items-center gap-3 text-left"
      >
        <Cover track={current} className="size-10 shrink-0 rounded-full" />
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium">{current.title}</span>
          <span className="eyebrow block truncate text-[0.5625rem] text-muted-foreground">
            {current.artist}
          </span>
        </span>
      </button>
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={toggle}
          aria-label={isPlaying ? "Pausar" : "Tocar"}
          className="grid size-10 cursor-pointer place-items-center rounded-full bg-foreground text-background transition active:scale-90"
        >
          {isPlaying ? (
            <Pause className="size-4 fill-current" />
          ) : (
            <Play className="size-4 translate-x-px fill-current" />
          )}
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Próxima música"
          className="grid size-10 cursor-pointer place-items-center rounded-full text-foreground transition active:scale-90"
        >
          <SkipForward className="size-4 fill-current" />
        </button>
      </div>
      <div className="absolute inset-x-6 bottom-0 h-0.5 overflow-hidden rounded-full">
        <div className="h-full bg-primary transition-[width]" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function BottomNav() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-lg flex-col gap-2 px-4">
      <div className="pointer-events-auto">
        <MiniPlayer />
      </div>
      <nav
        aria-label="Navegação principal"
        className="glass-strong pointer-events-auto flex items-center justify-between rounded-full p-1.5"
      >
        <Link to="/" activeOptions={{ exact: true }} aria-label="Início" className={itemClass}>
          <House />
        </Link>
        <Link to="/explore" aria-label="Explorar" className={itemClass}>
          <Compass />
        </Link>
        <Link
          to="/search"
          aria-label="Buscar"
          className="grid size-12 place-items-center rounded-full bg-foreground text-background transition active:scale-90 data-[status=active]:bg-primary [&_svg]:size-5"
        >
          <Plus strokeWidth={2.5} />
        </Link>
        <Link to="/library" aria-label="Biblioteca" className={itemClass}>
          <Library />
        </Link>
        <Link to="/profile" aria-label="Perfil" className={itemClass}>
          <User />
        </Link>
      </nav>
    </div>
  );
}
