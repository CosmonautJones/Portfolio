import type { GarnishType } from "../types";
import { GLASS_CONFIGS } from "../data";

/* Static garnish art. The pour timeline animates the wrapping group. */

function LimeWheel({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`rotate(-18 ${x} ${y})`}>
      <circle cx={x} cy={y} r={11} fill="#4f9a2c" />
      <circle cx={x} cy={y} r={9.2} fill="#e9f7c8" />
      <circle cx={x} cy={y} r={8} fill="#a7d94e" />
      {[0, 45, 90, 135].map((angle) => (
        <line
          key={angle}
          x1={x}
          y1={y - 8}
          x2={x}
          y2={y + 8}
          stroke="#e9f7c8"
          strokeWidth={0.9}
          transform={`rotate(${angle} ${x} ${y})`}
        />
      ))}
      <circle cx={x} cy={y} r={1.4} fill="#e9f7c8" />
      <path
        d={`M${x - 6},${y - 6} A8.5,8.5 0 0,1 ${x + 3},${y - 8}`}
        stroke="#ffffff"
        strokeOpacity={0.55}
        strokeWidth={1.2}
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
}

function Cherry({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path
        d={`M${x},${y - 6} Q${x + 3},${y - 16} ${x - 3},${y - 22}`}
        fill="none"
        stroke="#5b3a1e"
        strokeWidth={1.4}
        strokeLinecap="round"
      />
      <circle cx={x} cy={y} r={6.5} fill="#b0102e" />
      <circle cx={x} cy={y} r={6.5} fill="url(#garnish-cherry-shine)" />
      <ellipse cx={x - 2.4} cy={y - 2.6} rx={1.8} ry={1.2} fill="#ffffff" fillOpacity={0.7} />
    </g>
  );
}

function OrangeSlice({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`rotate(-10 ${x} ${y})`}>
      <path d={`M${x - 13},${y} A13,13 0 0,1 ${x + 13},${y} Z`} fill="#e67e0a" />
      <path d={`M${x - 11},${y} A11,11 0 0,1 ${x + 11},${y} Z`} fill="#fff1d6" />
      <path d={`M${x - 9.6},${y} A9.6,9.6 0 0,1 ${x + 9.6},${y} Z`} fill="#ffad33" />
      {[30, 60, 90, 120, 150].map((angle) => {
        const rad = (angle * Math.PI) / 180;
        return (
          <line
            key={angle}
            x1={x}
            y1={y}
            x2={x - Math.cos(rad) * 9.6}
            y2={y - Math.sin(rad) * 9.6}
            stroke="#fff1d6"
            strokeWidth={0.8}
          />
        );
      })}
    </g>
  );
}

function GrapefruitWedge({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`rotate(14 ${x} ${y})`}>
      <path d={`M${x - 12},${y} A12,12 0 0,1 ${x + 12},${y} Z`} fill="#d9603b" />
      <path d={`M${x - 10},${y} A10,10 0 0,1 ${x + 10},${y} Z`} fill="#fde3d6" />
      <path d={`M${x - 8.6},${y} A8.6,8.6 0 0,1 ${x + 8.6},${y} Z`} fill="#f2788b" />
      {[45, 90, 135].map((angle) => {
        const rad = (angle * Math.PI) / 180;
        return (
          <line
            key={angle}
            x1={x}
            y1={y}
            x2={x - Math.cos(rad) * 8.6}
            y2={y - Math.sin(rad) * 8.6}
            stroke="#fde3d6"
            strokeWidth={0.8}
          />
        );
      })}
    </g>
  );
}

/* Deterministic salt crystals along the rim line. */
const SALT_JITTER = [0.4, -0.8, 1.1, -0.3, 0.9, -1.2, 0.2, -0.6, 1.3, -0.9, 0.5, -0.2, 1, -1.1, 0.7, -0.4, 0.1, -0.7, 1.2, -1];

function SaltRim({ glass }: { glass: string }) {
  const config = GLASS_CONFIGS[glass];
  const rimMatch = config.rim.match(/M([\d.]+),([\d.]+)\s+L([\d.]+),([\d.]+)/);
  if (!rimMatch) return null;

  const x1 = Number.parseFloat(rimMatch[1]) + 3;
  const y = Number.parseFloat(rimMatch[2]);
  const x2 = Number.parseFloat(rimMatch[3]) - 3;
  const count = SALT_JITTER.length;

  return (
    <g>
      {SALT_JITTER.map((jitter, i) => {
        const t = i / (count - 1);
        return (
          <rect
            key={i}
            x={x1 + (x2 - x1) * t - 1.1}
            y={y + jitter * 1.3 - 1.1}
            width={2.8}
            height={2.8}
            transform={`rotate(${i * 37} ${x1 + (x2 - x1) * t} ${y + jitter * 1.3})`}
            fill="#ffffff"
            fillOpacity={0.55 + (i % 3) * 0.12}
          />
        );
      })}
    </g>
  );
}

function RocketGarnish({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`rotate(18 ${x} ${y})`}>
      <path
        d={`M${x - 3},${y + 4} Q${x},${y + 16} ${x + 3},${y + 4} Z`}
        fill="#ffb547"
        data-pour="rocket-flame"
      />
      <path
        d={`M${x},${y - 20} C${x + 7},${y - 12} ${x + 6},${y - 2} ${x + 5},${y + 4} L${x - 5},${y + 4} C${x - 6},${y - 2} ${x - 7},${y - 12} ${x},${y - 20} Z`}
        fill="#eceaf8"
      />
      <path d={`M${x - 5},${y - 3} L${x - 10},${y + 6} L${x - 5},${y + 4} Z`} fill="#ff5468" />
      <path d={`M${x + 5},${y - 3} L${x + 10},${y + 6} L${x + 5},${y + 4} Z`} fill="#ff5468" />
      <circle cx={x} cy={y - 8} r={2.8} fill="#4cc9ff" stroke="#1d2340" strokeWidth={1} />
    </g>
  );
}

export function GarnishOverlay({
  type,
  glass,
}: {
  type: GarnishType;
  glass: string;
}) {
  const config = GLASS_CONFIGS[glass];
  const rimMatch = config.rim.match(/M([\d.]+),([\d.]+)\s+L([\d.]+),([\d.]+)/);
  const rimY = rimMatch ? Number.parseFloat(rimMatch[2]) : config.liquidTop;
  const rimRight = rimMatch ? Number.parseFloat(rimMatch[3]) : 160;
  // Perch the garnish on the right-hand lip of the glass.
  const x = rimRight - 14;
  const y = rimY - 2;

  return (
    <>
      <defs>
        <radialGradient id="garnish-cherry-shine" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ff5a75" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#5e0014" stopOpacity={0.4} />
        </radialGradient>
      </defs>
      {(type === "salt_rim" || type === "salt_grapefruit" || type === "salt_lime") && (
        <SaltRim glass={glass} />
      )}
      <g transform={`translate(${x} ${y}) scale(1.4) translate(${-x} ${-y})`}>
        {(() => {
          switch (type) {
            case "lime_wheel":
            case "salt_lime":
              return <LimeWheel x={x} y={y} />;
            case "cherry":
              return <Cherry x={x - 4} y={y + 8} />;
            case "orange_slice":
              return <OrangeSlice x={x} y={y} />;
            case "grapefruit_wedge":
            case "salt_grapefruit":
              return <GrapefruitWedge x={x} y={y} />;
            case "cherry_orange":
              return (
                <>
                  <OrangeSlice x={x} y={y} />
                  <Cherry x={x - 16} y={y + 8} />
                </>
              );
            case "rocket":
              return <RocketGarnish x={x - 4} y={y - 6} />;
            case "salt_rim":
              return null;
          }
        })()}
      </g>
    </>
  );
}
