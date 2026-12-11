"use client";

import { useId, useRef } from "react";
import type { Cocktail } from "./types";
import { GLASS_CONFIGS, ICE_POSITIONS } from "./data";
import { GlassSvg, rimGeometry } from "./svg/glasses";
import { GarnishOverlay } from "./svg/garnishes";
import { finishStops, seeded, shade } from "./palette";
import { BOTTLE_OFFSTAGE, streamHighlightPath, streamPath, streamXAt } from "./stream";
import { useGSAP } from "./gsap-setup";
import {
  TIN,
  buildPourTimeline,
  iceRestY,
  killPourTimeline,
  liquidLevels,
  pourFloor,
  pourPoint,
  tinRest,
  type PourSnapshot,
} from "./pour-timeline";

function wavePath(): string {
  let top = "M -120,0";
  for (let x = -120; x <= 320; x += 5) {
    top += ` L ${x},${(Math.sin((x / 40) * Math.PI * 2) * 1.8).toFixed(2)}`;
  }
  return top;
}

const WAVE_TOP = wavePath();
const WAVE_BAND = `${WAVE_TOP} L 320,7 L -120,7 Z`;

/*
 * Bottle art is drawn upright with the tip of its steel pour spout at (0,0),
 * so rotating the group about its origin keeps the spout exactly where the
 * stream starts.
 */
const BOTTLE_PATH = [
  "M -3.6,11",
  "L -3.6,26",
  "C -3.6,33 -12,34 -12,42",
  "L -12,90",
  "Q -12,94 -8,94",
  "L 8,94",
  "Q 12,94 12,90",
  "L 12,42",
  "C 12,34 3.6,33 3.6,26",
  "L 3.6,11",
  "Z",
].join(" ");

export function GlassScene({
  cocktail,
  reducedMotion,
  onSnapshot,
}: {
  cocktail: Cocktail;
  reducedMotion: boolean;
  onSnapshot: (snapshot: PourSnapshot) => void;
}) {
  const id = useId().replace(/:/g, "");
  const rootRef = useRef<SVGSVGElement>(null);
  const onSnapshotRef = useRef(onSnapshot);
  onSnapshotRef.current = onSnapshot;

  const config = GLASS_CONFIGS[cocktail.glass];
  const { tops, floor, surface } = liquidLevels(cocktail);
  const rim = rimGeometry(cocktail.glass);
  const { x: tipX, y: tipY } = pourPoint(cocktail);
  const streamFloor = pourFloor(cocktail);
  const shaken = cocktail.method === "shaken";
  const tin = tinRest(cocktail);
  const baseMatch = config.base.match(/M[\d.]+,([\d.]+)/);
  const baseY = baseMatch ? Number.parseFloat(baseMatch[1]) : 262;
  const stops = finishStops(cocktail);
  const depth = config.liquidBottom - surface;
  const swirlCy = surface + depth * 0.5;
  const swirlR = Math.min(26, depth / 2.1);

  const swirlD = (() => {
    let d = "";
    for (let s = 0; s <= 60; s++) {
      const t = s / 60;
      const angle = t * Math.PI * 4.2;
      const r = swirlR * (0.15 + t * 0.85);
      const x = 100 + Math.cos(angle) * r;
      const y = swirlCy + Math.sin(angle) * r * 0.42;
      d += `${s === 0 ? "M" : " L"} ${x.toFixed(1)},${y.toFixed(1)}`;
    }
    return d;
  })();

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const timeline = buildPourTimeline({
        root,
        cocktail,
        reducedMotion,
        onSnapshot: (snapshot) => onSnapshotRef.current(snapshot),
      });
      return () => killPourTimeline(timeline);
    },
    { dependencies: [cocktail.name, reducedMotion], revertOnUpdate: true }
  );

  const label = `${cocktail.name} being poured into a ${cocktail.glass} glass`;

  return (
    <svg
      ref={rootRef}
      viewBox="-70 -80 340 380"
      // Own compositing layer: the scene repaints every frame while pouring,
      // and without this it re-rastered the panel's spotlight gradients too
      // (Old Fashioned ~50 -> ~56 fps without GPU raster).
      className="h-auto w-full max-w-[400px] overflow-visible will-change-transform"
      role="img"
      aria-label={label}
      data-testid="glass-scene"
    >
      <defs>
        <clipPath id={`clip${id}`}>
          <path d={config.clip} />
        </clipPath>
        <clipPath id={`stream${id}`}>
          <rect data-pour="stream-mask" x={-70} y={tipY - 3} width={340} height={0} />
        </clipPath>
        <filter
          id={`soft${id}`}
          filterUnits="userSpaceOnUse"
          x={-40}
          y={-40}
          width={280}
          height={360}
        >
          <feGaussianBlur stdDeviation="0 2.6" />
        </filter>
        {cocktail.ingredients.map((ing, i) => (
          <linearGradient key={ing.name} id={`layer${id}-${i}`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor={shade(ing.color, -0.18)} />
            <stop offset="100%" stopColor={shade(ing.color, 0.12)} />
          </linearGradient>
        ))}
        <linearGradient
          id={`mix${id}`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={config.liquidBottom}
          x2="0"
          y2={surface}
        >
          {stops.map((color, i) => (
            <stop key={i} offset={`${(i / (stops.length - 1)) * 100}%`} stopColor={color} />
          ))}
        </linearGradient>
        <radialGradient id={`glow${id}`}>
          <stop offset="0%" stopColor={cocktail.color} stopOpacity={0.9} />
          <stop offset="55%" stopColor={cocktail.color} stopOpacity={0.25} />
          <stop offset="100%" stopColor={cocktail.color} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`halo${id}`}>
          <stop offset="0%" stopColor={cocktail.color} stopOpacity={0.35} />
          <stop offset="100%" stopColor={cocktail.color} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`glint${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="50%" stopColor="#ffffff" stopOpacity={0.45} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`steel${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#5d6670" />
          <stop offset="22%" stopColor="#e9eef3" />
          <stop offset="45%" stopColor="#a3acb6" />
          <stop offset="78%" stopColor="#c9d0d8" />
          <stop offset="100%" stopColor="#49515a" />
        </linearGradient>
        <linearGradient id={`bar${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#e8f6ff" stopOpacity={0} />
          <stop offset="50%" stopColor="#e8f6ff" stopOpacity={0.3} />
          <stop offset="100%" stopColor="#e8f6ff" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`bottle${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2b3a35" stopOpacity={0.95} />
          <stop offset="30%" stopColor="#4f6a60" stopOpacity={0.7} />
          <stop offset="100%" stopColor="#1a2420" stopOpacity={0.95} />
        </linearGradient>
        <linearGradient id={`ice${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f4fbff" stopOpacity={0.75} />
          <stop offset="55%" stopColor="#cfe8ff" stopOpacity={0.28} />
          <stop offset="100%" stopColor="#9ccfff" stopOpacity={0.4} />
        </linearGradient>
      </defs>

      {/* Backlight + bar-top glow */}
      <ellipse
        data-pour="halo"
        cx={100}
        cy={(rim.y + baseY) / 2}
        rx={150}
        ry={160}
        fill={`url(#halo${id})`}
        opacity={0}
      />
      <ellipse
        data-pour="glow"
        cx={100}
        cy={baseY + 3}
        rx={110}
        ry={14}
        fill={`url(#glow${id})`}
        opacity={0.08}
      />
      <line
        x1={-70}
        x2={270}
        y1={baseY + 2}
        y2={baseY + 2}
        stroke={`url(#bar${id})`}
        strokeWidth={1}
      />
      <ellipse cx={100} cy={baseY + 1} rx={42} ry={3.5} fill="#000000" opacity={0.55} />

      <g data-pour="glass">
        <g clipPath={`url(#clip${id})`}>
          <g filter={`url(#soft${id})`}>
            {/* Drawn top layer first so lower layers paint over its tail. */}
            {cocktail.ingredients
              .map((ing, i) => ({ ing, i }))
              .reverse()
              .map(({ ing, i }) => (
                <rect
                  key={ing.name}
                  data-pour={`liquid-${i}`}
                  x={-20}
                  width={240}
                  y={reducedMotion ? tops[i] : floor}
                  height={reducedMotion ? floor - tops[i] : 0}
                  fill={`url(#layer${id}-${i})`}
                />
              ))}
          </g>
          <rect
            data-pour="mix"
            x={-20}
            width={240}
            y={surface}
            height={floor - surface}
            fill={`url(#mix${id})`}
            opacity={0}
          />

          {cocktail.isSecret &&
            Array.from({ length: 16 }, (_, i) => (
              <circle
                key={`star-${i}`}
                data-pour="star"
                cx={rim.x1 + 22 + seeded(i) * (rim.x2 - rim.x1 - 44)}
                cy={surface + 6 + seeded(i + 20) * depth * 0.62}
                r={0.6 + seeded(i + 40) * 1.1}
                fill="#ffffff"
                opacity={0}
              />
            ))}

          {cocktail.fizzy &&
            Array.from({ length: 12 }, (_, i) => (
              <circle
                key={`fizz-${i}`}
                data-pour="fizz"
                cx={rim.x1 + 16 + seeded(i + 7) * (rim.x2 - rim.x1 - 32)}
                cy={config.liquidBottom - 4}
                r={0.8 + seeded(i + 11) * 1}
                fill="none"
                stroke="#ffffff"
                strokeWidth={0.6}
                opacity={0}
              />
            ))}

          <path
            data-pour="swirl"
            data-origin={`100 ${swirlCy.toFixed(1)}`}
            d={swirlD}
            fill="none"
            stroke={shade(cocktail.color, 0.45)}
            strokeWidth={1.6}
            strokeLinecap="round"
            opacity={0}
          />

          <g data-pour="wave" fill={cocktail.ingredients[0]?.color ?? "#ffffff"} opacity={0}>
            <path d={WAVE_BAND} />
            <path d={WAVE_TOP} fill="none" stroke="#ffffff" strokeOpacity={0.5} strokeWidth={0.9} />
          </g>

          <rect
            data-pour="glint"
            x={-190}
            y={-20}
            width={34}
            height={340}
            fill={`url(#glint${id})`}
            transform="skewX(-18)"
            opacity={0.8}
          />
        </g>

        {config.hasIce &&
          ICE_POSITIONS.map((ice, i) => (
            <g
              key={`ice-${i}`}
              data-pour="ice"
              transform={`translate(0 ${iceRestY(cocktail, i)})`}
              opacity={0}
            >
              <g transform={`translate(${100 + ice.dx} 0) rotate(${ice.angle})`}>
                <rect
                  x={-ice.size / 2}
                  y={-ice.size / 2}
                  width={ice.size}
                  height={ice.size}
                  rx={3.5}
                  fill={`url(#ice${id})`}
                  stroke="#ffffff"
                  strokeOpacity={0.55}
                  strokeWidth={0.8}
                />
                <path
                  d={`M ${-ice.size / 2 + 3},${-ice.size / 2 + 5} L ${-ice.size / 2 + 3},${ice.size / 2 - 6}`}
                  stroke="#ffffff"
                  strokeOpacity={0.7}
                  strokeWidth={1.2}
                  strokeLinecap="round"
                />
                <rect
                  x={-ice.size / 2 + 5}
                  y={-ice.size / 2 + 5}
                  width={ice.size - 10}
                  height={ice.size - 10}
                  rx={2}
                  fill="none"
                  stroke="#ffffff"
                  strokeOpacity={0.2}
                  strokeWidth={0.6}
                />
              </g>
            </g>
          ))}

        <GlassSvg glass={cocktail.glass} />

        {cocktail.method === "stirred" && (
          <g data-pour="spoon" opacity={0}>
            <line
              x1={86}
              y1={rim.y - 64}
              x2={90}
              y2={config.liquidBottom - 14}
              stroke="#d9dee6"
              strokeWidth={2.2}
              strokeLinecap="round"
            />
            <line
              x1={86.6}
              y1={rim.y - 40}
              x2={89}
              y2={rim.y + 30}
              stroke="#8a94a3"
              strokeWidth={2.2}
              strokeDasharray="1.6 2.2"
            />
            <circle cx={86} cy={rim.y - 66} r={3.4} fill="#d9dee6" />
            <ellipse cx={90} cy={config.liquidBottom - 12} rx={3.2} ry={5} fill="#d9dee6" />
          </g>
        )}

        <g data-pour="garnish" opacity={reducedMotion ? 1 : 0}>
          <GarnishOverlay type={cocktail.garnishType} glass={cocktail.glass} />
        </g>
      </g>

      {/* Served pulse */}
      <ellipse
        data-pour="burst"
        cx={100}
        cy={rim.y}
        rx={rim.rx + 6}
        ry={Math.max(6, rim.rx * 0.12)}
        fill="none"
        stroke={cocktail.color}
        strokeWidth={1.6}
        opacity={0}
      />
      {Array.from({ length: 10 }, (_, i) => (
        <circle
          key={`spark-${i}`}
          data-pour="spark"
          cx={rim.x1 + 8 + (i / 9) * (rim.x2 - rim.x1 - 16)}
          cy={rim.y}
          r={i % 3 === 0 ? 1.6 : 1.1}
          fill={i % 2 ? "#ffffff" : shade(cocktail.color, 0.3)}
          opacity={0}
        />
      ))}

      {/* Shaker tin: lip (top-right corner) at its origin, standing left of the glass */}
      {shaken && (
        <g data-pour="tin" transform={`translate(${tin.x} ${tin.y})`}>
          <path
            d={`M ${-TIN.width},0 L 0,0 L -4,${TIN.height} L ${-TIN.width + 4},${TIN.height} Z`}
            fill={`url(#steel${id})`}
            stroke="#e8f6ff"
            strokeOpacity={0.35}
            strokeWidth={0.8}
          />
          <rect x={-TIN.width} y={0} width={TIN.width} height={4} fill="#dfe5ec" fillOpacity={0.9} />
          <path d={`M ${-TIN.width + 1.6},34 L -1.6,34`} stroke="#000000" strokeOpacity={0.25} strokeWidth={1.2} />
          <path d={`M ${-TIN.width + 1.8},37 L -1.8,37`} stroke="#ffffff" strokeOpacity={0.25} strokeWidth={0.8} />
          <path
            d={`M ${-TIN.width + 9},8 L ${-TIN.width + 11.5},${TIN.height - 6}`}
            stroke="#ffffff"
            strokeOpacity={0.55}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          {/* Frost that blooms as the tin chills during the shake */}
          <g data-pour="frost" opacity={0}>
            <path
              d={`M ${-TIN.width + 1},5 L -1,5 L -4.6,${TIN.height - 1} L ${-TIN.width + 4.6},${TIN.height - 1} Z`}
              fill="#eef8ff"
              fillOpacity={0.35}
            />
            {Array.from({ length: 26 }, (_, i) => (
              <circle
                key={i}
                cx={-TIN.width + 5 + seeded(i + 60) * (TIN.width - 10)}
                cy={8 + seeded(i + 90) * (TIN.height - 14)}
                r={0.5 + seeded(i + 120) * 0.9}
                fill="#ffffff"
                fillOpacity={0.7}
              />
            ))}
          </g>
          {/* Cobbler cap, fitted for the shake */}
          <g data-pour="tin-cap" opacity={0}>
            <path
              d={`M ${-TIN.width + 2},2 L -2,2 L -9,-22 L ${-TIN.width + 9},-22 Z`}
              fill={`url(#steel${id})`}
              stroke="#e8f6ff"
              strokeOpacity={0.35}
              strokeWidth={0.8}
            />
            <rect x={-TIN.width / 2 - 6} y={-30} width={12} height={8.5} rx={2} fill={`url(#steel${id})`} />
            <rect x={-TIN.width + 1} y={-1.5} width={TIN.width - 2} height={3.5} fill="#cfd6de" />
          </g>
        </g>
      )}

      {/* Stream: a tapered parabola revealed by a moving mask */}
      <g data-pour="stream" clipPath={`url(#stream${id})`} opacity={0}>
        <path
          data-pour="stream-body"
          d={streamPath(tipX, tipY, streamFloor, 0)}
          fill={cocktail.ingredients[0]?.color ?? "#ffffff"}
        />
        <path
          data-pour="stream-hi"
          d={streamHighlightPath(tipX, tipY, streamFloor, 0)}
          fill="#ffffff"
          fillOpacity={0.5}
        />
      </g>
      <ellipse
        data-pour="impact"
        cx={streamXAt(tipX, tipY, config.liquidBottom)}
        cy={config.liquidBottom}
        rx={5}
        ry={1.4}
        fill="#ffffff"
        fillOpacity={0.6}
        opacity={0}
      />

      {/* Bottle */}
      <g
        data-pour="bottle"
        transform={`translate(${tipX + BOTTLE_OFFSTAGE.ox} ${tipY + BOTTLE_OFFSTAGE.oy}) rotate(${BOTTLE_OFFSTAGE.angle})`}
        opacity={0}
      >
        <g transform="scale(1.45)">
          <path
            d={BOTTLE_PATH}
            fill={`url(#bottle${id})`}
            stroke="#e8f6ff"
            strokeOpacity={0.45}
            strokeWidth={0.8}
          />
          <rect
            data-pour="bottle-body"
            x={-10.6}
            y={42}
            width={21.2}
            height={50.5}
            rx={2}
            fill={cocktail.ingredients[0]?.color ?? "#ffffff"}
            fillOpacity={0.5}
          />
          <rect x={-12} y={56} width={24} height={21} fill="#f2ede1" fillOpacity={0.93} />
          <rect x={-12} y={62} width={24} height={2.4} fill="#ff5468" />
          <rect x={-8} y={67.5} width={16} height={1.2} fill="#1a2420" fillOpacity={0.45} />
          <rect x={-8} y={70.5} width={11} height={1.2} fill="#1a2420" fillOpacity={0.45} />
          <path
            d="M -8,44 L -8,88"
            stroke="#ffffff"
            strokeOpacity={0.35}
            strokeWidth={1.4}
            strokeLinecap="round"
          />
          {/* Rubber collar + steel speed pourer */}
          <rect x={-4.6} y={6.5} width={9.2} height={5} rx={1.2} fill="#1d2328" />
          <path d="M -1.1,0 L 1.1,0 L 1.8,7 L -1.8,7 Z" fill="#c9ced6" />
          <path d="M -0.5,0.6 L -0.9,6.4" stroke="#ffffff" strokeOpacity={0.7} strokeWidth={0.5} />
        </g>
      </g>

      {Array.from({ length: 5 }, (_, i) => (
        <circle
          key={`splash-${i}`}
          data-pour="splash"
          cx={streamXAt(tipX, tipY, config.liquidBottom)}
          cy={config.liquidBottom}
          r={i % 2 ? 1.3 : 1.8}
          fill={cocktail.ingredients[0]?.color ?? "#ffffff"}
          opacity={0}
        />
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <circle
          key={`bubble-${i}`}
          data-pour="bubble"
          cx={100}
          cy={config.liquidBottom}
          r={1.4 + (i % 3) * 0.5}
          fill="none"
          stroke="#ffffff"
          strokeOpacity={0.8}
          strokeWidth={0.7}
          opacity={0}
        />
      ))}
    </svg>
  );
}
