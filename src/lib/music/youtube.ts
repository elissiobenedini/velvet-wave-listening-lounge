import { thumb } from "./demo";
import type { Playlist, Track } from "./types";

const BASE = "https://www.googleapis.com/youtube/v3";

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&quot;": '"',
  "&#39;": "'",
  "&lt;": "<",
  "&gt;": ">",
};

export function decodeEntities(text: string): string {
  return text.replace(/&amp;|&quot;|&#39;|&lt;|&gt;/g, (m) => ENTITIES[m] ?? m);
}

const NOISE =
  /\s*[([][^)\]]*(official|oficial|video|vídeo|clipe|audio|áudio|lyric|letra|remaster|4k|hd|m\/v|visualizer)[^)\]]*[)\]]/gi;

/** Separa "Artista - Música (Official Video)" em artista e título limpos. */
export function parseTitle(rawTitle: string, channel: string): { title: string; artist: string } {
  const cleaned = decodeEntities(rawTitle).replace(NOISE, "").trim();
  const match = /^(.+?)\s+[-–—]\s+(.+)$/.exec(cleaned);
  if (match?.[1] && match[2]) {
    return { artist: match[1].trim(), title: match[2].trim() };
  }
  const artist = decodeEntities(channel)
    .replace(/\s*-\s*Topic$/i, "")
    .replace(/VEVO$/i, "")
    .replace(/\s*Official$/i, "")
    .trim();
  return { title: cleaned || decodeEntities(rawTitle), artist: artist || "YouTube" };
}

export class YouTubeError extends Error {}

async function yt<T>(path: string, params: Record<string, string>, key: string): Promise<T> {
  const url = new URL(`${BASE}/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("key", key);
  const res = await fetch(url);
  if (!res.ok) {
    if (res.status === 400 || res.status === 403) {
      throw new YouTubeError(
        "O YouTube recusou a chave. Confira se ela está correta, se a YouTube Data API v3 está ativada e se a cota diária não acabou.",
      );
    }
    throw new YouTubeError("Não foi possível falar com o YouTube agora. Tente de novo em instantes.");
  }
  return (await res.json()) as T;
}

interface Snippet {
  title: string;
  channelTitle: string;
  videoOwnerChannelTitle?: string;
  resourceId?: { videoId?: string };
  thumbnails?: { medium?: { url: string }; high?: { url: string } };
}

function toTrack(id: string, snippet: Snippet): Track {
  const { title, artist } = parseTitle(
    snippet.title,
    snippet.videoOwnerChannelTitle ?? snippet.channelTitle,
  );
  return { id, title, artist, thumbnail: thumb(id) };
}

export async function searchTracks(query: string, key: string): Promise<Track[]> {
  const data = await yt<{ items: { id: { videoId?: string }; snippet: Snippet }[] }>(
    "search",
    { part: "snippet", type: "video", videoCategoryId: "10", maxResults: "25", q: query },
    key,
  );
  return data.items.flatMap((item) =>
    item.id.videoId ? [toTrack(item.id.videoId, item.snippet)] : [],
  );
}

export async function searchPlaylists(query: string, key: string): Promise<Playlist[]> {
  const data = await yt<{ items: { id: { playlistId?: string }; snippet: Snippet }[] }>(
    "search",
    { part: "snippet", type: "playlist", maxResults: "16", q: query },
    key,
  );
  return data.items.flatMap((item) =>
    item.id.playlistId
      ? [
          {
            id: item.id.playlistId,
            title: decodeEntities(item.snippet.title),
            owner: decodeEntities(item.snippet.channelTitle),
            thumbnail:
              item.snippet.thumbnails?.high?.url ?? item.snippet.thumbnails?.medium?.url ?? "",
          },
        ]
      : [],
  );
}

export async function trendingTracks(key: string): Promise<Track[]> {
  const data = await yt<{ items: { id: string; snippet: Snippet }[] }>(
    "videos",
    {
      part: "snippet",
      chart: "mostPopular",
      videoCategoryId: "10",
      regionCode: "BR",
      maxResults: "24",
    },
    key,
  );
  return data.items.map((item) => toTrack(item.id, item.snippet));
}

export async function playlistTracks(playlistId: string, key: string): Promise<Track[]> {
  const data = await yt<{ items: { snippet: Snippet }[] }>(
    "playlistItems",
    { part: "snippet", playlistId, maxResults: "50" },
    key,
  );
  return data.items.flatMap((item) => {
    const id = item.snippet.resourceId?.videoId;
    if (!id || !item.snippet.videoOwnerChannelTitle) return []; // vídeo privado ou removido
    return [toTrack(id, item.snippet)];
  });
}
