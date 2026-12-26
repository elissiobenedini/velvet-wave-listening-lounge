import { Heart, ListPlus } from "lucide-react";

import type { Track } from "@/lib/music/types";
import { cn } from "@/lib/utils";

import { Cover } from "./Cover";
import { usePlayer } from "./PlayerProvider";

interface TrackRowProps {
  track: Track;
  /** Lista que vira a fila quando a música é tocada. */
  list?: Track[];
}

export function TrackRow({ track, list }: TrackRowProps) {
  const { current, hasStarted, playTrack, toggleLike, isLiked, addToQueue } = usePlayer();
  const active = hasStarted && current.id === track.id;
  const liked = isLiked(track.id);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-1">
      <button
        type="button"
        onClick={() => playTrack(track, list)}
        aria-label={`Tocar ${track.title}, ${track.artist}`}
        className="flex min-w-0 cursor-pointer items-center gap-3 rounded-2xl p-1.5 text-left transition hover:bg-glass active:scale-[0.99]"
      >
        <Cover track={track} className="size-12 shrink-0 rounded-xl" />
        <span className="min-w-0">
          <span className={cn("block truncate text-sm font-medium", active && "text-primary")}>
            {track.title}
          </span>
          <span className="eyebrow mt-0.5 block truncate text-[0.625rem] text-muted-foreground">
            {track.artist}
          </span>
        </span>
      </button>
      <div className="flex shrink-0 items-center">
        <button
          type="button"
          onClick={() => toggleLike(track)}
          aria-label={liked ? `Remover ${track.title} das curtidas` : `Curtir ${track.title}`}
          aria-pressed={liked}
          className="grid size-9 cursor-pointer place-items-center rounded-full text-muted-foreground transition hover:text-foreground"
        >
          <Heart className={cn("size-4", liked && "fill-primary text-primary")} />
        </button>
        <button
          type="button"
          onClick={() => addToQueue(track)}
          aria-label={`Adicionar ${track.title} à fila`}
          className="grid size-9 cursor-pointer place-items-center rounded-full text-muted-foreground transition hover:text-foreground"
        >
          <ListPlus className="size-4" />
        </button>
      </div>
    </div>
  );
}
