/**
 * Pour stream geometry. The liquid leaves the spout along the bottle's neck
 * and then falls under gravity, so the stream is a parabola: it kicks out
 * of the neck, bends, and drops near-vertically into the glass. It is
 * widest at the spout and thins as it speeds up.
 *
 * Every path built here has the same command and point count, so GSAP can
 * tween between wobble phases with a plain attr tween.
 */

/** Bottle rotation while pouring, in degrees (art is drawn upright, spout at 0,0). */
export const POUR_ANGLE = -125;

/** Bottle offset and angle when it is off stage, relative to the pour point. */
export const BOTTLE_OFFSTAGE = { ox: 70, oy: -34, angle: -24 };

const SPEED = 62;
const GRAVITY = 2100;
const SAMPLES = 26;

const rad = (POUR_ANGLE * Math.PI) / 180;
/** Unit vector out of the spout: the upright neck direction (0,-1), rotated. */
const DIR = { x: Math.sin(rad), y: -Math.cos(rad) };
const VX = DIR.x * SPEED;
const VY = DIR.y * SPEED;

function timeToY(spoutY: number, y: number): number {
  const drop = Math.max(0, y - spoutY);
  return (-VY + Math.sqrt(VY * VY + 2 * GRAVITY * drop)) / GRAVITY;
}

/**
 * Pours default to the left (a bottle tipped from the right). Pass
 * `mirror = -1` for a vessel tipped from the left, pouring to the right.
 */
export type PourSide = 1 | -1;

/** Where the stream's center crosses a given height. */
export function streamXAt(
  spoutX: number,
  spoutY: number,
  y: number,
  mirror: PourSide = 1
): number {
  return spoutX + VX * mirror * timeToY(spoutY, y);
}

function centerAt(spoutX: number, spoutY: number, t: number, mirror: PourSide) {
  return {
    x: spoutX + VX * mirror * t,
    y: spoutY + VY * t + 0.5 * GRAVITY * t * t,
    tx: VX * mirror,
    ty: VY + GRAVITY * t,
  };
}

function fmt(n: number): string {
  return n.toFixed(2);
}

function ribbon(
  spoutX: number,
  spoutY: number,
  floorY: number,
  phase: number,
  widthAt: (frac: number) => number,
  offsetAt: (frac: number, width: number) => number,
  mirror: PourSide
): string {
  const tEnd = timeToY(spoutY, floorY);
  const left: string[] = [];
  const right: string[] = [];

  for (let i = 0; i <= SAMPLES; i++) {
    const frac = i / SAMPLES;
    const c = centerAt(spoutX, spoutY, tEnd * frac, mirror);
    const len = Math.hypot(c.tx, c.ty) || 1;
    // Unit normal, pointing to the stream's left (the viewer's left as it falls).
    const nx = c.ty / len;
    const ny = -c.tx / len;
    const width = widthAt(frac);
    const wobble = Math.sin(frac * 9 + phase) * 0.75 * Math.pow(frac, 0.8);
    const mid = offsetAt(frac, width) + wobble;
    left.push(`${fmt(c.x + nx * (mid + width / 2))},${fmt(c.y + ny * (mid + width / 2))}`);
    right.push(`${fmt(c.x + nx * (mid - width / 2))},${fmt(c.y + ny * (mid - width / 2))}`);
  }

  return `M ${left.join(" L ")} L ${right.reverse().join(" L ")} Z`;
}

/** Filled outline of the stream from the spout down to `floorY`. */
export function streamPath(
  spoutX: number,
  spoutY: number,
  floorY: number,
  phase = 0,
  mirror: PourSide = 1
): string {
  return ribbon(
    spoutX,
    spoutY,
    floorY,
    phase,
    (frac) => 2.1 + 3.3 * Math.pow(1 - frac, 1.6),
    () => 0,
    mirror
  );
}

/** A thin specular strip riding the stream's lit edge. */
export function streamHighlightPath(
  spoutX: number,
  spoutY: number,
  floorY: number,
  phase = 0,
  mirror: PourSide = 1
): string {
  return ribbon(
    spoutX,
    spoutY,
    floorY,
    phase,
    (frac) => 0.45 + 0.7 * Math.pow(1 - frac, 1.4),
    // Keep the highlight on the stream's upper (lit) side either way round.
    (frac) => (2.1 + 3.3 * Math.pow(1 - frac, 1.6)) * 0.22 * mirror,
    mirror
  );
}
