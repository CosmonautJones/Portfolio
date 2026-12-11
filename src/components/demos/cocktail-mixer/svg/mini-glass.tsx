import { memo, useId } from "react";
import type { Cocktail } from "../types";
import { GLASS_CONFIGS, ICE_POSITIONS } from "../data";
import { finishStops, seeded, shade } from "../palette";
import { iceRestY, liquidLevels } from "../pour-timeline";
import { GlassSvg, rimGeometry } from "./glasses";
import { GarnishOverlay } from "./garnishes";

function surfaceLine(): string {
  let d = "M -80,0";
  for (let x = -80; x <= 280; x += 6) {
    d += ` L ${x},${(Math.sin((x / 40) * Math.PI * 2) * 1.6).toFixed(2)}`;
  }
  return d;
}

const SURFACE = surfaceLine();
const SURFACE_BAND = `${SURFACE} L 280,6 L -80,6 Z`;

/**
 * A finished, served drink for the menu cards. The surface drifts while the
 * card is hovered (CSS in the stage styles), everything else is static.
 */
export const MiniGlass = memo(function MiniGlass({
  cocktail,
  className,
}: {
  cocktail: Cocktail;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const config = GLASS_CONFIGS[cocktail.glass];
  const { surface } = liquidLevels(cocktail);
  const rim = rimGeometry(cocktail.glass);
  const stops = finishStops(cocktail);
  const depth = config.liquidBottom - surface;

  return (
    <svg viewBox="-20 -40 240 330" className={className} aria-hidden="true">
      <defs>
        <clipPath id={`mclip${id}`}>
          <path d={config.clip} />
        </clipPath>
        <linearGradient
          id={`mfill${id}`}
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
        <linearGradient id={`mice${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f4fbff" stopOpacity={0.7} />
          <stop offset="100%" stopColor="#9ccfff" stopOpacity={0.3} />
        </linearGradient>
      </defs>

      <g clipPath={`url(#mclip${id})`}>
        <rect
          x={-20}
          y={surface}
          width={240}
          height={config.liquidBottom - surface + 20}
          fill={`url(#mfill${id})`}
        />
        {cocktail.isSecret &&
          Array.from({ length: 10 }, (_, i) => (
            <circle
              key={i}
              className="mixer-twinkle"
              style={{ animationDelay: `${seeded(i) * 2}s` }}
              cx={rim.x1 + 24 + seeded(i) * (rim.x2 - rim.x1 - 48)}
              cy={surface + 6 + seeded(i + 20) * depth * 0.6}
              r={0.8 + seeded(i + 40) * 1.2}
              fill="#ffffff"
            />
          ))}
        <g transform={`translate(0 ${surface})`}>
          <g className="mixer-slosh" fill={shade(stops[stops.length - 1], 0.08)}>
            <path d={SURFACE_BAND} />
            <path d={SURFACE} fill="none" stroke="#ffffff" strokeOpacity={0.55} strokeWidth={1} />
          </g>
        </g>
      </g>

      {config.hasIce &&
        ICE_POSITIONS.map((ice, i) => {
          const restY = iceRestY(cocktail, i);
          const y = Math.min(restY, surface + ice.size * 0.34 + ice.dy * 0.35);
          return (
            <g key={i} transform={`translate(${100 + ice.dx} ${y}) rotate(${ice.angle})`}>
              <rect
                x={-ice.size / 2}
                y={-ice.size / 2}
                width={ice.size}
                height={ice.size}
                rx={3.5}
                fill={`url(#mice${id})`}
                stroke="#ffffff"
                strokeOpacity={0.5}
                strokeWidth={0.9}
              />
            </g>
          );
        })}

      <GlassSvg glass={cocktail.glass} />
      <GarnishOverlay type={cocktail.garnishType} glass={cocktail.glass} />
    </svg>
  );
});
