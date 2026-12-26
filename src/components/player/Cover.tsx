import { useEffect, useState } from "react";

import { hiResThumb } from "@/lib/music/demo";
import type { Track } from "@/lib/music/types";
import { cn } from "@/lib/utils";

interface CoverProps {
  track: Track;
  /** Usa a imagem grande; volta para a pequena quando o YouTube não tem a grande. */
  large?: boolean;
  priority?: boolean;
  className?: string;
}

export function Cover({ track, large = false, priority = false, className }: CoverProps) {
  const [src, setSrc] = useState(large ? hiResThumb(track.id) : track.thumbnail);

  useEffect(() => {
    setSrc(large ? hiResThumb(track.id) : track.thumbnail);
  }, [track.id, track.thumbnail, large]);

  return (
    <img
      src={src}
      alt={`Capa de ${track.title}`}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      onLoad={(e) => {
        // O YouTube devolve uma miniatura cinza de 120px quando a grande não existe.
        if (large && e.currentTarget.naturalWidth <= 120 && src !== track.thumbnail) {
          setSrc(track.thumbnail);
        }
      }}
      onError={() => {
        if (src !== track.thumbnail) setSrc(track.thumbnail);
      }}
      className={cn("object-cover", className)}
    />
  );
}
