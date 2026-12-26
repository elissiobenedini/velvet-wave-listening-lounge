import type { Track } from "./types";

export const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
export const hiResThumb = (id: string) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;

const demo = (id: string, title: string, artist: string): Track => ({
  id,
  title,
  artist,
  thumbnail: thumb(id),
});

/** Faixas de demonstração, usadas enquanto não há chave do YouTube. */
export const DEMO_TRACKS: Track[] = [
  demo("4NRXx6U8ABQ", "Blinding Lights", "The Weeknd"),
  demo("5NV6Rdv1a3I", "Get Lucky", "Daft Punk"),
  demo("YQHsXMglC9A", "Hello", "Adele"),
  demo("dvgZkm1xWPE", "Viva La Vida", "Coldplay"),
  demo("OPf0YbXqDm0", "Uptown Funk", "Mark Ronson ft. Bruno Mars"),
  demo("djV11Xbc914", "Take On Me", "a-ha"),
  demo("8UVNT4wvIGY", "Somebody That I Used To Know", "Gotye ft. Kimbra"),
  demo("hT_nvWreIhg", "Counting Stars", "OneRepublic"),
  demo("7wtfhZwyrcc", "Believer", "Imagine Dragons"),
  demo("Zi_XLOBDo_Y", "Billie Jean", "Michael Jackson"),
  demo("hTWKbfoikeg", "Smells Like Teen Spirit", "Nirvana"),
  demo("kJQP7kiw5Fk", "Despacito", "Luis Fonsi ft. Daddy Yankee"),
  demo("ZbZSe6N_BXs", "Happy", "Pharrell Williams"),
  demo("dQw4w9WgXcQ", "Never Gonna Give You Up", "Rick Astley"),
  demo("9bZkp7q19f0", "Gangnam Style", "PSY"),
];

export const GENRES = [
  "Pop",
  "MPB",
  "Sertanejo",
  "Rock",
  "Funk",
  "Samba",
  "Hip-hop",
  "Eletrônica",
  "Jazz",
  "Lo-fi",
];
