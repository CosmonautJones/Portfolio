/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { COCKTAILS, THE_COSMONAUT } from "../data";
import {
  buildPourTimeline,
  killPourTimeline,
  liquidLevels,
  pourPoint,
  strainLip,
  tinRest,
  pourDuration,
  type PourSnapshot,
} from "../pour-timeline";

function svgEl(tag: string): SVGElement {
  return document.createElementNS("http://www.w3.org/2000/svg", tag);
}

function mountRoot(ingredientCount: number): SVGSVGElement {
  const root = svgEl("svg") as SVGSVGElement;
  const glass = svgEl("g");
  glass.setAttribute("data-pour", "glass");
  root.append(glass);

  for (let i = 0; i < ingredientCount; i++) {
    const liquid = svgEl("rect");
    liquid.setAttribute("data-pour", `liquid-${i}`);
    liquid.setAttribute("x", "0");
    liquid.setAttribute("width", "200");
    liquid.setAttribute("y", "250");
    liquid.setAttribute("height", "0");
    glass.append(liquid);
  }

  const wave = svgEl("path");
  wave.setAttribute("data-pour", "wave");
  wave.setAttribute("d", "M 0,3 L 240,3 L 240,12 L 0,12 Z");
  glass.append(wave);

  const ice = svgEl("g");
  ice.setAttribute("data-pour", "ice");
  glass.append(ice);

  const garnish = svgEl("g");
  garnish.setAttribute("data-pour", "garnish");
  glass.append(garnish);

  const bottle = svgEl("g");
  bottle.setAttribute("data-pour", "bottle");
  const bottleBody = svgEl("rect");
  bottleBody.setAttribute("data-pour", "bottle-body");
  bottle.append(bottleBody);
  root.append(bottle);

  const stream = svgEl("path");
  stream.setAttribute("data-pour", "stream");
  stream.setAttribute(
    "d",
    "M 100,75 Q 102,120 100,180"
  );
  stream.setAttribute("stroke", "#fff");
  stream.setAttribute("stroke-width", "3");
  stream.setAttribute("fill", "none");
  root.append(stream);

  for (let i = 0; i < 3; i++) {
    const splash = svgEl("circle");
    splash.setAttribute("data-pour", "splash");
    splash.setAttribute("cx", "100");
    splash.setAttribute("cy", "140");
    splash.setAttribute("r", "2");
    root.append(splash);
  }

  for (let i = 0; i < 4; i++) {
    const bubble = svgEl("circle");
    bubble.setAttribute("data-pour", "bubble");
    bubble.setAttribute("cx", "100");
    bubble.setAttribute("cy", "200");
    bubble.setAttribute("r", "2");
    root.append(bubble);
  }

  const tin = svgEl("g");
  tin.setAttribute("data-pour", "tin");
  const cap = svgEl("g");
  cap.setAttribute("data-pour", "tin-cap");
  tin.append(cap);
  root.append(tin);

  const mix = svgEl("rect");
  mix.setAttribute("data-pour", "mix");
  glass.append(mix);

  document.body.append(root);
  return root;
}

function collectSnapshots(
  cocktail: (typeof COCKTAILS)[number],
  reducedMotion = false
): { snapshots: PourSnapshot[]; duration: number } {
  const root = mountRoot(cocktail.ingredients.length);
  const snapshots: PourSnapshot[] = [];
  const timeline = buildPourTimeline({
    root,
    cocktail,
    reducedMotion,
    onSnapshot: (snapshot) => snapshots.push({ ...snapshot }),
  });
  const duration = timeline.duration();
  if (!reducedMotion) {
    timeline.progress(1);
  }
  timeline.kill();
  root.remove();
  return { snapshots, duration };
}

describe("buildPourTimeline", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("starts from an empty glass", () => {
    const margarita = COCKTAILS[0];
    const root = mountRoot(margarita.ingredients.length);
    const snapshots: PourSnapshot[] = [];
    const timeline = buildPourTimeline({
      root,
      cocktail: margarita,
      reducedMotion: false,
      onSnapshot: (snapshot) => snapshots.push({ ...snapshot }),
    });
    expect(snapshots[0]).toEqual({
      pouredCount: 0,
      activePour: null,
      phase: "prep",
      allDone: false,
    });
    timeline.kill();
    root.remove();
  });

  it("serves a three-ingredient shaken recipe in under 7 seconds", () => {
    const margarita = COCKTAILS[0];
    expect(margarita.ingredients).toHaveLength(3);
    const { snapshots, duration } = collectSnapshots(margarita);
    expect(duration).toBeLessThan(7);
    expect(pourDuration(3, "stirred", true)).toBeLessThan(6);
    expect(snapshots.at(-1)).toEqual({
      pouredCount: 3,
      activePour: null,
      phase: "done",
      allDone: true,
    });
  });

  it("walks through the phases in order, straining shaken drinks", () => {
    const phasesOf = (name: string) =>
      collectSnapshots(COCKTAILS.find((c) => c.name === name)!)
        .snapshots.map((s) => s.phase)
        .filter((phase, i, all) => phase !== all[i - 1]);
    expect(phasesOf("Margarita")).toEqual(["prep", "pour", "mix", "strain", "garnish", "done"]);
    expect(phasesOf("Old Fashioned")).toEqual(["prep", "pour", "mix", "garnish", "done"]);
  });

  it("emits a snapshot when the first pour starts", () => {
    const margarita = COCKTAILS[0];
    const { snapshots } = collectSnapshots(margarita);
    expect(
      snapshots.some((s) => s.pouredCount === 1 && s.activePour === 0)
    ).toBe(true);
  });

  it("shows the completed recipe immediately for reduced motion", () => {
    const margarita = COCKTAILS[0];
    const { snapshots, duration } = collectSnapshots(margarita, true);
    expect(duration).toBe(0);
    expect(snapshots).toEqual([
      { pouredCount: 3, activePour: null, phase: "done", allDone: true },
    ]);
  });

  it("shakes in the tin, never the serving glass", () => {
    const paloma = COCKTAILS.find((c) => c.method === "built")!;
    const margarita = COCKTAILS.find((c) => c.method === "shaken")!;

    const builtRoot = mountRoot(paloma.ingredients.length);
    const shakenRoot = mountRoot(margarita.ingredients.length);
    const built = buildPourTimeline({
      root: builtRoot,
      cocktail: paloma,
      reducedMotion: false,
      onSnapshot: vi.fn(),
    });
    const shaken = buildPourTimeline({
      root: shakenRoot,
      cocktail: margarita,
      reducedMotion: false,
      onSnapshot: vi.fn(),
    });

    expect(shaken.getTweensOf(shakenRoot.querySelector('[data-pour="glass"]')!)).toHaveLength(0);
    expect(built.getTweensOf(builtRoot.querySelector('[data-pour="glass"]')!)).toHaveLength(0);
    // The cobbler cap goes on and comes off around the shake.
    expect(shaken.getTweensOf(shakenRoot.querySelector('[data-pour="tin-cap"]')!).length).toBe(2);

    // Mid-shake the tin is up off the bar and tilted.
    shaken.seek(shaken.labels["mix"] + 0.9, false);
    const tinTransform = shakenRoot.querySelector('[data-pour="tin"]')!.getAttribute("transform")!;
    const [, , ty] = tinTransform.match(/translate\(([-\d.]+) ([-\d.]+)\)/)!.map(Number);
    expect(ty).toBeLessThan(tinRest(margarita).y - 40);

    // Straining: the tin's lip sits on the strain point, tipped to pour right.
    shaken.seek(shaken.labels["mix"] + 2.1, false);
    const strain = shakenRoot
      .querySelector('[data-pour="tin"]')!
      .getAttribute("transform")!
      .match(/translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)/)!
      .slice(1)
      .map(Number);
    const lip = strainLip(margarita);
    expect(strain[0]).toBeCloseTo(lip.x, 0);
    expect(strain[1]).toBeCloseTo(lip.y, 0);
    expect(strain[2]).toBeCloseTo(125, 0);

    killPourTimeline(built);
    killPourTimeline(shaken);
    builtRoot.remove();
    shakenRoot.remove();
  });

  it.each(["Margarita", "Paloma"])("holds the bottle's spout on the pour point (%s)", (name) => {
    const margarita = COCKTAILS.find((c) => c.name === name)!;
    const root = mountRoot(margarita.ingredients.length);
    const bottle = root.querySelector('[data-pour="bottle"]')!;
    const timeline = buildPourTimeline({
      root,
      cocktail: margarita,
      reducedMotion: false,
      onSnapshot: vi.fn(),
    });
    // Mid-pour of the first ingredient. The bottle pose is applied from
    // onUpdate, so seek with callbacks on, as real playback does.
    timeline.seek(timeline.labels["pour-0"] + 0.6, false);
    const match = bottle
      .getAttribute("transform")!
      .match(/translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)/)!;
    const [x, y, angle] = match.slice(1).map(Number);
    const point = pourPoint(margarita);
    expect(x).toBeCloseTo(point.x, 0);
    expect(Math.abs(y - point.y)).toBeLessThan(1);
    expect(angle).toBeLessThan(-120);
    expect(angle).toBeGreaterThan(-130);
    expect(bottle.getAttribute("opacity")).toBe("1.000");
    killPourTimeline(timeline);
    root.remove();
  });

  it("ends the stream at the liquid surface and lets the tail drop in", () => {
    const margarita = COCKTAILS.find((c) => c.name === "Paloma")!;
    const root = mountRoot(margarita.ingredients.length);
    const mask = svgEl("rect");
    mask.setAttribute("data-pour", "stream-mask");
    root.append(mask);
    const timeline = buildPourTimeline({
      root,
      cocktail: margarita,
      reducedMotion: false,
      onSnapshot: vi.fn(),
    });
    const { tops } = liquidLevels(margarita);
    const start = timeline.labels["pour-0"];

    timeline.seek(start + 0.82, false);
    const bottom = Number(mask.getAttribute("y")) + Number(mask.getAttribute("height"));
    expect(bottom).toBeCloseTo(tops[0], 0);

    timeline.seek(start + 0.94, false);
    expect(Number(mask.getAttribute("height"))).toBeCloseTo(0, 1);
    expect(Number(mask.getAttribute("y"))).toBeCloseTo(tops[0], 0);
    killPourTimeline(timeline);
    root.remove();
  });

  it("drives a bar spoon for stirred drinks", () => {
    const oldFashioned = COCKTAILS.find((c) => c.method === "stirred")!;
    const root = mountRoot(oldFashioned.ingredients.length);
    const spoon = svgEl("g");
    spoon.setAttribute("data-pour", "spoon");
    root.append(spoon);
    const timeline = buildPourTimeline({
      root,
      cocktail: oldFashioned,
      reducedMotion: false,
      onSnapshot: vi.fn(),
    });
    expect(timeline.getTweensOf(spoon).length).toBeGreaterThan(0);
    killPourTimeline(timeline);
    root.remove();
  });

  it("kills the show and its ambient loop without throwing", () => {
    const root = mountRoot(THE_COSMONAUT.ingredients.length);
    const timeline = buildPourTimeline({
      root,
      cocktail: THE_COSMONAUT,
      reducedMotion: false,
      onSnapshot: vi.fn(),
    });
    timeline.progress(1);
    const ambient = (timeline.data as { ambient: gsap.core.Timeline }).ambient;
    expect(ambient.isActive() || ambient.paused() === false).toBe(true);
    expect(() => killPourTimeline(timeline)).not.toThrow();
    root.remove();
  });
});
