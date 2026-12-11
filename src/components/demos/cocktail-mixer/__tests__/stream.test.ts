import { describe, it, expect } from "vitest";
import { POUR_ANGLE, streamHighlightPath, streamPath, streamXAt } from "../stream";

function points(d: string): Array<[number, number]> {
  return Array.from(d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)).map((m) => [
    Number.parseFloat(m[1]),
    Number.parseFloat(m[2]),
  ]);
}

describe("pour stream geometry", () => {
  const spoutX = 118;
  const spoutY = 21;
  const floorY = 240;

  it("starts at the spout", () => {
    const pts = points(streamPath(spoutX, spoutY, floorY));
    const half = pts.length / 2;
    // First left point and last right point straddle the spout.
    const [lx, ly] = pts[0];
    const [rx, ry] = pts[pts.length - 1];
    expect((lx + rx) / 2).toBeCloseTo(spoutX, 0);
    expect((ly + ry) / 2).toBeCloseTo(spoutY, 0);
    expect(half).toBeGreaterThan(10);
  });

  it("reaches the floor of the glass", () => {
    const pts = points(streamPath(spoutX, spoutY, floorY));
    const maxY = Math.max(...pts.map(([, y]) => y));
    expect(maxY).toBeGreaterThan(floorY - 3);
    expect(maxY).toBeLessThan(floorY + 3);
  });

  it("kicks out along the neck, away from the bottle", () => {
    // The bottle is up and to the right, so the stream drifts left as it falls.
    expect(streamXAt(spoutX, spoutY, floorY)).toBeLessThan(spoutX - 5);
    expect(streamXAt(spoutX, spoutY, spoutY)).toBeCloseTo(spoutX, 5);
    expect(POUR_ANGLE).toBeLessThan(-90);
  });

  it("is wider at the spout than where it lands", () => {
    const pts = points(streamPath(spoutX, spoutY, floorY));
    const n = pts.length / 2;
    const width = (i: number) => {
      const [lx, ly] = pts[i];
      const [rx, ry] = pts[pts.length - 1 - i];
      return Math.hypot(lx - rx, ly - ry);
    };
    expect(width(0)).toBeGreaterThan(width(n - 1) * 1.8);
  });

  it("keeps the same point count across wobble phases so it can tween", () => {
    const a = streamPath(spoutX, spoutY, floorY, 0);
    const b = streamPath(spoutX, spoutY, floorY, 2.1);
    expect(a).not.toEqual(b);
    expect(points(a)).toHaveLength(points(b).length);
    expect(points(streamHighlightPath(spoutX, spoutY, floorY, 0))).toHaveLength(
      points(a).length
    );
  });
});
