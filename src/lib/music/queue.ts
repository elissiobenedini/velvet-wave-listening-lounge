/** Próxima posição da fila. No modo aleatório nunca repete a faixa atual. */
export function nextIndex(
  length: number,
  current: number,
  shuffle: boolean,
  random: () => number = Math.random,
): number {
  if (length <= 0) return -1;
  if (length === 1) return 0;
  if (shuffle) {
    const pick = Math.min(length - 2, Math.floor(random() * (length - 1)));
    return pick >= current ? pick + 1 : pick;
  }
  return (current + 1) % length;
}

export function prevIndex(length: number, current: number): number {
  if (length <= 0) return -1;
  return (current - 1 + length) % length;
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}
