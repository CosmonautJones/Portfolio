import { useId } from "react";
import { GLASS_CONFIGS } from "../data";

export function rimGeometry(glass: string) {
  const config = GLASS_CONFIGS[glass];
  const match = config.rim.match(/M([\d.]+),([\d.]+)\s+L([\d.]+),([\d.]+)/);
  const x1 = match ? Number.parseFloat(match[1]) : 20;
  const y = match ? Number.parseFloat(match[2]) : config.liquidTop;
  const x2 = match ? Number.parseFloat(match[3]) : 180;
  return { x1, x2, y, cx: (x1 + x2) / 2, rx: (x2 - x1) / 2 };
}

/**
 * Glass body art. Drawn on top of the liquid so the edges read as glass.
 * Colors are fixed light tones: the bar stage is always dark.
 */
export function GlassSvg({ glass, detail = true }: { glass: string; detail?: boolean }) {
  const rawId = useId();
  const id = rawId.replace(/:/g, "");
  const config = GLASS_CONFIGS[glass];
  const rim = rimGeometry(glass);
  const rimRy = Math.max(2.5, rim.rx * 0.06);

  return (
    <g>
      <defs>
        <linearGradient id={`body${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={0.16} />
          <stop offset="18%" stopColor="#ffffff" stopOpacity={0.03} />
          <stop offset="70%" stopColor="#ffffff" stopOpacity={0.01} />
          <stop offset="92%" stopColor="#ffffff" stopOpacity={0.1} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity={0.02} />
        </linearGradient>
        <linearGradient id={`edge${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e8f6ff" stopOpacity={0.75} />
          <stop offset="60%" stopColor="#e8f6ff" stopOpacity={0.35} />
          <stop offset="100%" stopColor="#e8f6ff" stopOpacity={0.6} />
        </linearGradient>
      </defs>

      <path
        d={config.outline}
        fill={`url(#body${id})`}
        stroke={`url(#edge${id})`}
        strokeWidth={1.6}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Rim: back lip faint, front lip bright */}
      <path
        d={`M${rim.x1},${rim.y} A${rim.rx},${rimRy} 0 0,1 ${rim.x2},${rim.y}`}
        fill="none"
        stroke="#e8f6ff"
        strokeOpacity={0.28}
        strokeWidth={1.2}
      />
      <path
        d={`M${rim.x1},${rim.y} A${rim.rx},${rimRy} 0 0,0 ${rim.x2},${rim.y}`}
        fill="none"
        stroke="#ffffff"
        strokeOpacity={0.7}
        strokeWidth={1.6}
      />

      {/* Heavy base */}
      <path
        d={config.base}
        fill="none"
        stroke="#e8f6ff"
        strokeOpacity={0.55}
        strokeWidth={3.5}
        strokeLinecap="round"
      />

      {detail && (
        <>
          <path
            d={config.highlight}
            fill="none"
            stroke="#ffffff"
            strokeOpacity={0.45}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          {config.hasIce && (
            <g fill="#e8f6ff">
              {[
                [0, 0.25, 1.6],
                [1, 0.38, 1.3],
                [0, 0.52, 1.1],
                [1, 0.14, 1.4],
                [0, 0.7, 1.2],
                [1, 0.62, 1.5],
                [0, 0.38, 0.9],
                [1, 0.48, 1.1],
              ].map(([side, t, r], i) => {
                const span = config.liquidBottom - config.liquidTop;
                const cy = config.liquidTop + span * t;
                const cx = side === 0 ? rim.x1 + 13 + t * 8 : rim.x2 - 13 - t * 8;
                return <circle key={i} cx={cx} cy={cy} r={r} fillOpacity={0.22} />;
              })}
            </g>
          )}
        </>
      )}
    </g>
  );
}
