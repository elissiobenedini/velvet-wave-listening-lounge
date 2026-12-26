import type { Track } from "./types";

interface LrcResult {
  plainLyrics?: string | null;
}

async function query(params: Record<string, string>): Promise<string | null> {
  const url = new URL("https://lrclib.net/api/search");
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url);
  if (!res.ok) return null;
  const list = (await res.json()) as LrcResult[];
  return list.find((item) => item.plainLyrics)?.plainLyrics ?? null;
}

/** Busca a letra no LRCLIB (o YouTube não fornece letras). */
export async function fetchLyrics(track: Track): Promise<string | null> {
  const artist = track.artist.split(/\s+(ft\.|feat\.|&|,)\s+/i)[0] ?? track.artist;
  return (
    (await query({ track_name: track.title, artist_name: artist })) ??
    (await query({ q: `${artist} ${track.title}` }))
  );
}
