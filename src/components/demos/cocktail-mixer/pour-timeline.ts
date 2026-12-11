import type { Cocktail, MixMethod } from "./types";
import { gsap } from "./gsap-setup";
import { GLASS_CONFIGS, ICE_POSITIONS, measureOunces } from "./data";
import {
  BOTTLE_OFFSTAGE,
  POUR_ANGLE,
  streamHighlightPath,
  streamPath,
  streamXAt,
} from "./stream";

/* ─── Snapshot contract (drives the recipe ticket) ──────────────────── */

export type PourPhase = "prep" | "pour" | "mix" | "garnish" | "done";

export interface PourSnapshot {
  pouredCount: number;
  activePour: number | null;
  phase: PourPhase;
  allDone: boolean;
}

/* ─── Timing ────────────────────────────────────────────────────────── */

export const POUR_INTRO = 0.35;
export const ICE_INTRO = 0.75;
export const POUR_SLOT = 0.95;
export const GARNISH_DURATION = 0.55;
export const POUR_FINISH = 0.3;

export const MIX_DURATION: Record<MixMethod, number> = {
  shaken: 1,
  stirred: 1.2,
  built: 0.7,
};

export function pourDuration(
  ingredientCount: number,
  method: MixMethod = "shaken",
  iced = false
): number {
  return (
    (iced ? ICE_INTRO : POUR_INTRO) +
    ingredientCount * POUR_SLOT +
    MIX_DURATION[method] +
    GARNISH_DURATION +
    POUR_FINISH
  );
}

/* ─── Geometry shared with the scene ────────────────────────────────── */

export const BOTTLE_TIP_X = 118;

export function rimY(cocktail: Cocktail): number {
  const config = GLASS_CONFIGS[cocktail.glass];
  const match = config.rim.match(/M[\d.]+,([\d.]+)/);
  return match ? Number.parseFloat(match[1]) : config.liquidTop;
}

export function bottleTipY(cocktail: Cocktail): number {
  return rimY(cocktail) - 34;
}

/**
 * Where each ingredient's layer tops out. Layers are sized by volume, with a
 * floor so a dash of bitters still reads.
 */
export function liquidLevels(cocktail: Cocktail) {
  const config = GLASS_CONFIGS[cocktail.glass];
  const weights = cocktail.ingredients.map((ing) =>
    Math.max(measureOunces(ing.amount), 0.45)
  );
  const total = weights.reduce((sum, w) => sum + w, 0);
  const span = config.liquidBottom - config.liquidTop;
  let acc = 0;
  const tops = weights.map((w) => {
    acc += w;
    return config.liquidBottom - (span * acc) / total;
  });
  return {
    config,
    tops,
    /** Layers extend below the glass floor; the clip path trims them. */
    floor: config.liquidBottom + 14,
    surface: tops[tops.length - 1] ?? config.liquidTop,
  };
}

export function iceRestY(cocktail: Cocktail, index: number): number {
  const config = GLASS_CONFIGS[cocktail.glass];
  const ice = ICE_POSITIONS[index];
  return config.liquidBottom - ice.size * 0.6 - (index === 2 ? ice.size * 0.85 : 0);
}

function iceFloatY(cocktail: Cocktail, index: number, surface: number): number {
  const ice = ICE_POSITIONS[index];
  return Math.min(iceRestY(cocktail, index), surface + ice.size * 0.34 + ice.dy * 0.35);
}

/* ─── Helpers ───────────────────────────────────────────────────────── */

function pourEl(root: Element, name: string): Element | null {
  return root.querySelector(`[data-pour="${name}"]`);
}

function pourAll(root: Element, name: string): Element[] {
  return Array.from(root.querySelectorAll(`[data-pour="${name}"]`));
}

function setIf(
  target: gsap.TweenTarget | null | undefined,
  vars: gsap.TweenVars
): void {
  if (target == null) return;
  if (Array.isArray(target) && target.length === 0) return;
  gsap.set(target, vars);
}

function seeded(i: number): number {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/* ─── Finished state (reduced motion + end of show) ─────────────────── */

function applyFinishedState(root: Element, cocktail: Cocktail): void {
  const { tops, floor, surface } = liquidLevels(cocktail);

  cocktail.ingredients.forEach((_, i) => {
    setIf(pourEl(root, `liquid-${i}`), {
      attr: { y: tops[i], height: floor - tops[i] },
    });
  });

  setIf(pourEl(root, "mix"), { opacity: 1 });
  pourAll(root, "bottle").forEach((b) => b.setAttribute("opacity", "0"));
  setIf(pourEl(root, "stream"), { opacity: 0 });
  setIf(pourEl(root, "stream-hi"), { opacity: 0 });
  setIf(pourEl(root, "impact"), { opacity: 0 });
  setIf(pourAll(root, "splash"), { opacity: 0 });
  setIf(pourAll(root, "bubble"), { opacity: 0 });
  setIf(pourEl(root, "swirl"), { opacity: 0 });
  setIf(pourEl(root, "spoon"), { opacity: 0 });
  setIf(pourEl(root, "burst"), { opacity: 0 });
  setIf(pourAll(root, "spark"), { opacity: 0 });
  setIf(pourAll(root, "star"), { opacity: 0.9 });
  setIf(pourEl(root, "garnish"), { opacity: 1, y: 0, rotation: 0 });
  setIf(pourEl(root, "wave"), {
    opacity: 1,
    y: surface,
    attr: { fill: cocktail.color },
  });
  setIf(pourEl(root, "glow"), { opacity: 0.9 });
  setIf(pourEl(root, "halo"), { opacity: 0.5 });
  setIf(pourEl(root, "glass"), { rotation: 0, x: 0, y: 0 });
  pourAll(root, "ice").forEach((cube, i) => {
    if (i >= ICE_POSITIONS.length) return;
    gsap.set(cube, { opacity: 1, y: iceFloatY(cocktail, i, surface) });
  });
}

/* ─── Method beats ──────────────────────────────────────────────────── */

function addMixBeat(
  tl: gsap.core.Timeline,
  root: Element,
  cocktail: Cocktail,
  at: number
): void {
  const glass = pourEl(root, "glass");
  const mix = pourEl(root, "mix");
  const swirl = pourEl(root, "swirl");
  const spoon = pourEl(root, "spoon");
  const wave = pourEl(root, "wave");
  const { config } = liquidLevels(cocktail);
  const pivot = `100 ${config.liquidBottom}`;
  const method = cocktail.method;
  const duration = MIX_DURATION[method];

  switch (method) {
    case "shaken": {
      if (glass) {
        tl.to(
          glass,
          { duration: 0.62, rotation: 4.5, ease: "barShake", svgOrigin: pivot },
          at
        );
        tl.to(glass, { duration: 0.62, y: -3, ease: "barShake" }, at);
        tl.to(
          glass,
          { duration: 0.14, rotation: 0, y: 0, ease: "power2.out", svgOrigin: pivot },
          at + 0.62
        );
      }
      break;
    }
    case "stirred": {
      if (spoon) {
        tl.fromTo(
          spoon,
          { opacity: 0, y: -70, x: 0 },
          { duration: 0.25, opacity: 1, y: 0, ease: "power2.out" },
          at
        );
        tl.to(
          spoon,
          { duration: 0.16, x: 12, ease: "sine.inOut", yoyo: true, repeat: 3 },
          at + 0.25
        );
        tl.to(
          spoon,
          { duration: 0.12, x: -12, ease: "sine.inOut", yoyo: true, repeat: 1 },
          at + 0.25 + 0.64
        );
        tl.to(
          spoon,
          { duration: 0.22, y: -80, opacity: 0, ease: "power2.in" },
          at + duration - 0.22
        );
      }
      if (glass) {
        // Small settle as the spoon lifts out.
        tl.to(
          glass,
          { duration: 0.18, rotation: -1.4, svgOrigin: pivot, ease: "sine.out" },
          at + duration - 0.25
        );
        tl.to(
          glass,
          { duration: 0.22, rotation: 0, svgOrigin: pivot, ease: "sine.inOut" },
          at + duration - 0.07
        );
      }
      break;
    }
    case "built":
      break;
    default: {
      const _exhaustive: never = method;
      void _exhaustive;
    }
  }

  if (swirl && method !== "built") {
    tl.fromTo(
      swirl,
      { opacity: 0, drawSVG: "0% 0%", rotation: 0 },
      {
        duration: duration * 0.85,
        opacity: 0.65,
        drawSVG: "0% 100%",
        rotation: 300,
        svgOrigin: swirl.getAttribute("data-origin") ?? "100 150",
        ease: "power2.inOut",
      },
      at
    );
    tl.to(swirl, { duration: 0.25, opacity: 0 }, at + duration * 0.8);
  }

  if (mix) {
    tl.fromTo(
      mix,
      { opacity: 0 },
      {
        duration: method === "built" ? duration : duration * 0.75,
        opacity: 1,
        ease: "sine.inOut",
      },
      at + (method === "built" ? 0 : 0.2)
    );
  }
  if (wave) {
    tl.to(wave, { duration: 0.4, attr: { fill: cocktail.color } }, at + duration * 0.5);
  }
}

/* ─── Ambient loop (after the drink is served) ──────────────────────── */

function buildAmbient(root: Element, cocktail: Cocktail): gsap.core.Timeline {
  const amb = gsap.timeline({ paused: true });
  const wave = pourEl(root, "wave");
  const glint = pourEl(root, "glint");
  const halo = pourEl(root, "halo");
  const fizz = pourAll(root, "fizz");
  const stars = pourAll(root, "star");
  const ice = pourAll(root, "ice");
  const flame = pourEl(root, "rocket-flame");
  const { surface, config } = liquidLevels(cocktail);

  if (wave) {
    amb.fromTo(
      wave,
      { x: 0 },
      { x: -40, duration: 2.6, ease: "none", repeat: -1 },
      0
    );
  }
  if (glint) {
    amb.fromTo(
      glint,
      { x: -150 },
      { x: 260, duration: 1.4, ease: "power2.inOut", repeat: -1, repeatDelay: 4.5 },
      1.2
    );
  }
  if (halo) {
    amb.to(
      halo,
      { opacity: 0.32, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 },
      0
    );
  }
  ice.forEach((cube, i) => {
    amb.to(
      cube,
      {
        y: `+=${1.6 + i * 0.4}`,
        rotation: i % 2 ? 2 : -2,
        transformOrigin: "50% 50%",
        duration: 1.9 + i * 0.35,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      },
      i * 0.3
    );
  });
  fizz.forEach((bubble, i) => {
    const rise = config.liquidBottom - surface - 6;
    amb.fromTo(
      bubble,
      { y: 0, x: 0, opacity: 0 },
      {
        keyframes: {
          y: [0, -rise * 0.5, -rise],
          x: [0, (seeded(i) - 0.5) * 6, (seeded(i + 9) - 0.5) * 8],
          opacity: [0, 0.75, 0],
        },
        duration: 1.6 + seeded(i + 3) * 1.4,
        ease: "none",
        repeat: -1,
      },
      seeded(i + 5) * 1.8
    );
  });
  stars.forEach((star, i) => {
    amb.to(
      star,
      {
        opacity: 0.2,
        scale: 0.5,
        transformOrigin: "50% 50%",
        duration: 0.9 + seeded(i) * 1.2,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      },
      seeded(i + 2) * 1.5
    );
  });
  if (flame) {
    amb.to(
      flame,
      {
        scaleY: 1.35,
        transformOrigin: "50% 0%",
        duration: 0.12,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      },
      0
    );
  }
  return amb;
}

/* ─── Master timeline ───────────────────────────────────────────────── */

export function buildPourTimeline({
  root,
  cocktail,
  reducedMotion,
  onSnapshot,
}: {
  root: Element;
  cocktail: Cocktail;
  reducedMotion: boolean;
  onSnapshot: (snapshot: PourSnapshot) => void;
}): gsap.core.Timeline {
  const count = cocktail.ingredients.length;
  const doneSnapshot: PourSnapshot = {
    pouredCount: count,
    activePour: null,
    phase: "done",
    allDone: true,
  };

  if (reducedMotion) {
    applyFinishedState(root, cocktail);
    onSnapshot(doneSnapshot);
    return gsap.timeline();
  }

  const { config, tops, floor } = liquidLevels(cocktail);
  const tl = gsap.timeline({
    defaults: { ease: "power3.out", immediateRender: false, lazy: false },
  });
  const tipX = BOTTLE_TIP_X;
  const tipY = bottleTipY(cocktail);

  const bottle = pourEl(root, "bottle");
  const bottleBody = pourEl(root, "bottle-body");
  const stream = pourEl(root, "stream");
  const streamBody = pourEl(root, "stream-body");
  const streamHi = pourEl(root, "stream-hi");
  const streamMask = pourEl(root, "stream-mask");
  const impact = pourEl(root, "impact");
  const wave = pourEl(root, "wave");
  const glass = pourEl(root, "glass");
  const garnish = pourEl(root, "garnish");
  const glow = pourEl(root, "glow");
  const halo = pourEl(root, "halo");
  const burst = pourEl(root, "burst");
  const mix = pourEl(root, "mix");
  const ice = pourAll(root, "ice");
  const splashes = pourAll(root, "splash");
  const bubbles = pourAll(root, "bubble");
  const sparks = pourAll(root, "spark");
  const stars = pourAll(root, "star");
  const fizz = pourAll(root, "fizz");
  const iced = config.hasIce && ice.length > 0;

  /* Reset to an empty glass. */
  /*
   * The bottle art is drawn with its spout at (0,0). Its transform is built
   * by hand from this state so the spout lands exactly on the pour point
   * (tipX, tipY), where the stream starts.
   */
  const pose = { ...BOTTLE_OFFSTAGE, opacity: 0 };
  const applyPose = () => {
    if (!bottle) return;
    bottle.setAttribute(
      "transform",
      `translate(${(tipX + pose.ox).toFixed(2)} ${(tipY + pose.oy).toFixed(2)}) rotate(${pose.angle.toFixed(2)})`
    );
    bottle.setAttribute("opacity", pose.opacity.toFixed(3));
  };
  applyPose();

  const maskTop = tipY - 3;
  const floorY = config.liquidBottom;
  const streamShapes = [0, 2.1, 4.2].map((phase) => streamPath(tipX, tipY, floorY, phase));
  const highlightShapes = [0, 2.1, 4.2].map((phase) =>
    streamHighlightPath(tipX, tipY, floorY, phase)
  );
  const landX = (y: number) => streamXAt(tipX, tipY, y);

  setIf(stream, { opacity: 0 });
  setIf(streamMask, { attr: { y: maskTop, height: 0 } });
  setIf(impact, { opacity: 0 });
  setIf(splashes, { opacity: 0, x: 0, y: 0 });
  setIf(bubbles, { opacity: 0, x: 0, y: 0, scale: 0.5, transformOrigin: "50% 50%" });
  setIf(sparks, { opacity: 0, x: 0, y: 0 });
  setIf(stars, { opacity: 0 });
  setIf(fizz, { opacity: 0 });
  setIf(mix, { opacity: 0 });
  setIf(burst, { opacity: 0, scale: 0.3, transformOrigin: "50% 50%" });
  setIf(garnish, { opacity: 0, y: -70, rotation: -25, transformOrigin: "50% 50%" });
  setIf(wave, { opacity: 0, y: config.liquidBottom, attr: { fill: cocktail.ingredients[0]?.color } });
  setIf(glass, { rotation: 0, x: 0, y: 0, svgOrigin: `100 ${config.liquidBottom}` });
  setIf(glow, { opacity: 0.08 });
  setIf(halo, { opacity: 0 });
  ice.forEach((cube) => gsap.set(cube, { opacity: 0, y: -60 }));
  cocktail.ingredients.forEach((_, i) => {
    setIf(pourEl(root, `liquid-${i}`), { attr: { y: floor, height: 0 } });
  });

  onSnapshot({ pouredCount: 0, activePour: null, phase: "prep", allDone: false });

  /* Ice first: it is built over ice, not under it. */
  if (iced) {
    ice.forEach((cube, i) => {
      if (i >= ICE_POSITIONS.length) return;
      tl.fromTo(
        cube,
        { opacity: 0, y: rimY(cocktail) - 70 },
        {
          duration: 0.42,
          opacity: 1,
          y: iceRestY(cocktail, i),
          ease: "bounce.out",
        },
        0.05 + i * 0.12
      );
    });
  }

  const pourStart = iced ? ICE_INTRO : POUR_INTRO;

  cocktail.ingredients.forEach((ing, i) => {
    const at = pourStart + i * POUR_SLOT;
    const layer = pourEl(root, `liquid-${i}`);
    const base = i === 0 ? config.liquidBottom : tops[i - 1];
    const top = tops[i];

    // Beats within the slot.
    const enterAt = at + 0.02;
    const tiltAt = at + 0.24;
    const flowAt = at + 0.34; // liquid leaves the spout
    const landAt = at + 0.47; // stream reaches the surface
    const fillEnd = at + 0.82;
    const cutAt = at + 0.8; // bottle tips back, flow stops

    tl.addLabel(`pour-${i}`, at);
    tl.call(
      () => onSnapshot({ pouredCount: i + 1, activePour: i, phase: "pour", allDone: false }),
      undefined,
      at
    );

    if (bottleBody) tl.set(bottleBody, { attr: { fill: ing.color } }, at);
    if (streamBody) tl.set(streamBody, { attr: { fill: ing.color, d: streamShapes[0] } }, at);
    if (streamHi) tl.set(streamHi, { attr: { d: highlightShapes[0] } }, at);

    /* Bottle: one arc in, settle into the pour, one arc out. */
    if (bottle) {
      tl.fromTo(
        pose,
        { ...BOTTLE_OFFSTAGE, opacity: 0 },
        {
          ox: 10,
          oy: -12,
          angle: -72,
          opacity: 1,
          duration: 0.24,
          ease: "power2.out",
          onUpdate: applyPose,
        },
        enterAt
      );
      tl.to(
        pose,
        { ox: 0, oy: 0, angle: POUR_ANGLE, duration: 0.14, ease: "power2.inOut", onUpdate: applyPose },
        tiltAt
      );
      // The glug: the bottle rocks a touch as it pours.
      tl.to(
        pose,
        {
          angle: POUR_ANGLE - 2.5,
          oy: -0.6,
          duration: 0.09,
          ease: "sine.inOut",
          yoyo: true,
          repeat: 3,
          onUpdate: applyPose,
        },
        tiltAt + 0.14
      );
      tl.to(
        pose,
        {
          ...BOTTLE_OFFSTAGE,
          opacity: 0,
          duration: 0.17,
          ease: "power2.in",
          onUpdate: applyPose,
        },
        cutAt
      );
    }

    /* Stream: leading edge falls from the spout, ends on the rising surface,
       then the tail drops in once the bottle tips back. */
    if (stream) {
      tl.set(stream, { opacity: 1 }, flowAt);
      tl.set(stream, { opacity: 0 }, cutAt + 0.14);
    }
    if (streamMask) {
      tl.fromTo(
        streamMask,
        { attr: { y: maskTop, height: 0 } },
        { attr: { height: base - maskTop }, duration: landAt - flowAt, ease: "power2.in" },
        flowAt
      );
      tl.to(
        streamMask,
        { attr: { height: top - maskTop }, duration: fillEnd - landAt, ease: "power2.inOut" },
        landAt
      );
      tl.to(
        streamMask,
        { attr: { y: top, height: 0 }, duration: 0.13, ease: "power2.in" },
        cutAt
      );
    }
    if (streamBody) {
      tl.to(
        streamBody,
        { attr: { d: streamShapes[1] }, duration: 0.11, ease: "sine.inOut", yoyo: true, repeat: 3 },
        flowAt
      );
    }
    if (streamHi) {
      tl.to(
        streamHi,
        { attr: { d: highlightShapes[2] }, duration: 0.13, ease: "sine.inOut", yoyo: true, repeat: 2 },
        flowAt
      );
    }

    /* Where the stream lands: a churning ripple that rides the surface up. */
    if (impact) {
      tl.set(
        impact,
        { attr: { cx: landX(base), cy: base, rx: 3 }, opacity: 0 },
        landAt
      );
      tl.to(impact, { opacity: 0.9, duration: 0.06 }, landAt);
      tl.to(
        impact,
        { attr: { cx: landX(top), cy: top }, duration: fillEnd - landAt, ease: "power2.inOut" },
        landAt
      );
      tl.to(
        impact,
        { attr: { rx: 7 }, duration: 0.08, ease: "sine.inOut", yoyo: true, repeat: 3 },
        landAt
      );
      tl.to(impact, { opacity: 0, attr: { rx: 10 }, duration: 0.18, ease: "power1.out" }, cutAt + 0.1);
    }

    if (layer) {
      tl.set(layer, { attr: { y: base, height: floor - base } }, landAt);
      tl.to(
        layer,
        { duration: fillEnd - landAt, attr: { y: top, height: floor - top }, ease: "power2.inOut" },
        landAt
      );
    }
    if (wave) {
      tl.set(wave, { attr: { fill: ing.color } }, landAt);
      tl.to(wave, { duration: 0.18, opacity: 1 }, landAt);
      tl.fromTo(
        wave,
        { y: base },
        { duration: fillEnd - landAt, y: top, ease: "power2.inOut" },
        landAt
      );
    }
    if (glow) {
      tl.to(
        glow,
        { duration: 0.4, opacity: 0.12 + ((i + 1) / count) * 0.6, ease: "sine.out" },
        landAt
      );
    }
    if (iced) {
      ice.forEach((cube, ci) => {
        if (ci >= ICE_POSITIONS.length) return;
        tl.to(
          cube,
          { duration: 0.45, y: iceFloatY(cocktail, ci, top), ease: "sine.out" },
          landAt + 0.06 + ci * 0.04
        );
      });
    }

    /* First contact throws droplets up from the landing point. */
    splashes.forEach((dot, di) => {
      tl.set(dot, { attr: { fill: ing.color, cx: landX(base), cy: base } }, landAt);
      tl.fromTo(
        dot,
        { opacity: 0.95, x: 0, y: 0 },
        {
          duration: 0.42,
          opacity: 0,
          physics2D: {
            velocity: 50 + di * 15,
            angle: di % 2 ? -62 - di * 6 : -118 + di * 6,
            gravity: 480,
          },
          ease: "none",
        },
        landAt + di * 0.025
      );
    });

    /* Bubbles driven down by the stream wobble back up beside it. */
    bubbles.forEach((bubble, bi) => {
      const bx = landX(top) + (bi - 2) * 4.5;
      tl.set(bubble, { attr: { cx: bx, cy: top + 12 + (bi % 3) * 4 } }, landAt + 0.1);
      tl.fromTo(
        bubble,
        { opacity: 0.8, y: 0, scale: 0.4 },
        { duration: 0.45, y: -10 - bi * 2, scale: 1, opacity: 0, ease: "power1.out" },
        landAt + 0.1 + bi * 0.05
      );
    });

    tl.call(
      () => onSnapshot({ pouredCount: i + 1, activePour: null, phase: "pour", allDone: false }),
      undefined,
      cutAt + 0.13
    );
  });

  /* Mix. */
  const mixAt = pourStart + count * POUR_SLOT;
  tl.addLabel("mix", mixAt);
  tl.call(
    () => onSnapshot({ pouredCount: count, activePour: null, phase: "mix", allDone: false }),
    undefined,
    mixAt
  );
  addMixBeat(tl, root, cocktail, mixAt);
  if (stars.length) {
    tl.to(
      stars,
      { duration: 0.5, opacity: 0.9, stagger: 0.05, ease: "sine.out" },
      mixAt + MIX_DURATION[cocktail.method] * 0.5
    );
  }

  /* Garnish drops onto the rim. */
  const garnishAt = mixAt + MIX_DURATION[cocktail.method];
  tl.addLabel("garnish", garnishAt);
  tl.call(
    () => onSnapshot({ pouredCount: count, activePour: null, phase: "garnish", allDone: false }),
    undefined,
    garnishAt
  );
  if (garnish) {
    tl.to(
      garnish,
      { duration: 0.5, opacity: 1, y: 0, rotation: 0, ease: "back.out(2.2)" },
      garnishAt
    );
  }
  if (halo) {
    tl.to(halo, { duration: 0.6, opacity: 0.5, ease: "sine.out" }, garnishAt);
  }
  if (glow) {
    tl.to(glow, { duration: 0.6, opacity: 0.9, ease: "sine.out" }, garnishAt);
  }

  /* Served: a quick ring pulse and a few sparks off the rim. */
  const doneAt = garnishAt + GARNISH_DURATION;
  if (burst) {
    tl.fromTo(
      burst,
      { opacity: 0.85, scale: 0.4 },
      { duration: 0.7, opacity: 0, scale: 1.6, ease: "power2.out" },
      doneAt - 0.15
    );
  }
  sparks.forEach((spark, si) => {
    tl.fromTo(
      spark,
      { opacity: 1, x: 0, y: 0 },
      {
        duration: 0.75,
        opacity: 0,
        physics2D: {
          velocity: 90 + seeded(si) * 70,
          angle: -160 + (si / Math.max(sparks.length - 1, 1)) * 140,
          gravity: 260,
        },
        ease: "none",
      },
      doneAt - 0.1 + si * 0.015
    );
  });

  tl.addLabel("done", doneAt + POUR_FINISH);

  const ambient = buildAmbient(root, cocktail);
  tl.data = { ambient };
  tl.call(
    () => {
      onSnapshot(doneSnapshot);
      ambient.play(0);
    },
    undefined,
    doneAt + POUR_FINISH
  );
  return tl;
}

/** Kill the master timeline and any ambient loop it started. */
export function killPourTimeline(tl: gsap.core.Timeline): void {
  const data = tl.data as { ambient?: gsap.core.Timeline } | undefined;
  data?.ambient?.kill();
  tl.kill();
}
