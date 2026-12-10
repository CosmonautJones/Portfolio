import type { Cocktail } from "./types";

/** Mix a hex color toward black (negative) or white (positive). */
export function shade(hex: string, amount: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  const mixTo = amount < 0 ? 0 : 255;
  const t = Math.abs(amount);
  const r = Math.round(((n >> 16) & 255) * (1 - t) + mixTo * t);
  const g = Math.round(((n >> 8) & 255) * (1 - t) + mixTo * t);
  const b = Math.round((n & 255) * (1 - t) + mixTo * t);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

/** Stable pseudo-random number in [0, 1) for a given index. */
export function seeded(i: number): number {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** Bottom-to-top color stops for the finished, blended drink. */
export function finishStops(cocktail: Cocktail): string[] {
  if (cocktail.name === "Tequila Sunrise") {
    return ["#b3122c", "#e8432a", "#ff8a1f", "#ffb43a", "#ffc861"];
  }
  if (cocktail.isSecret) {
    return ["#3b1d8f", "#7c3aed", "#c026d3", "#e879f9"];
  }
  return [shade(cocktail.color, -0.28), cocktail.color, shade(cocktail.color, 0.22)];
}
