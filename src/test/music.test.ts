import { describe, expect, it } from "vitest";

import { nextIndex, prevIndex } from "@/lib/music/queue";
import { parseTitle } from "@/lib/music/youtube";

describe("fila de reprodução", () => {
  it("avança em ordem e volta ao início no fim da fila", () => {
    expect(nextIndex(3, 0, false)).toBe(1);
    expect(nextIndex(3, 2, false)).toBe(0);
  });

  it("no modo aleatório nunca repete a faixa atual", () => {
    for (const r of [0, 0.2, 0.5, 0.8, 0.999]) {
      for (let current = 0; current < 4; current++) {
        const next = nextIndex(4, current, true, () => r);
        expect(next).not.toBe(current);
        expect(next).toBeGreaterThanOrEqual(0);
        expect(next).toBeLessThan(4);
      }
    }
  });

  it("voltar na primeira faixa vai para a última", () => {
    expect(prevIndex(3, 0)).toBe(2);
  });
});

describe("títulos do YouTube", () => {
  it("separa artista e música e remove o sufixo de vídeo oficial", () => {
    expect(parseTitle("The Weeknd - Blinding Lights (Official Video)", "TheWeekndVEVO")).toEqual({
      artist: "The Weeknd",
      title: "Blinding Lights",
    });
  });

  it("usa o canal como artista quando o título não traz o artista", () => {
    expect(parseTitle("Evid&#39;ncias", "Chitãozinho & Xororó - Topic")).toEqual({
      artist: "Chitãozinho & Xororó",
      title: "Evid'ncias",
    });
  });
});
