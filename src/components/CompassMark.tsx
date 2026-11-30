interface Props {
  size?: number
  animated?: boolean
  className?: string
}

const C = 200 // centre of the 400×400 view box

function polar(r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180
  return { x: C + r * Math.cos(rad), y: C + r * Math.sin(rad) }
}

/** One arm of the compass rose: two halves in different shades for depth */
function RoseArm({ angle, length, width, dark, light }: { angle: number; length: number; width: number; dark: string; light: string }) {
  return (
    <g transform={`rotate(${angle} ${C} ${C})`}>
      <polygon points={`${C},${C - length} ${C + width},${C} ${C},${C}`} fill={dark} />
      <polygon points={`${C},${C - length} ${C - width},${C} ${C},${C}`} fill={light} />
    </g>
  )
}

/**
 * The app's compass symbol: "finding the way home".
 * Pure SVG, so it scales cleanly and needs no image files.
 */
export default function CompassMark({ size = 360, animated = true, className }: Props) {
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5)
  const numbers = Array.from({ length: 12 }, (_, i) => i * 30)

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 400 400"
      className={className}
      role="img"
      aria-label="Compass symbol"
    >
      <defs>
        <radialGradient id="cm-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--color-mint-200)" stopOpacity="0.95" />
          <stop offset="70%" stopColor="var(--color-mint-100)" stopOpacity="0.4" />
          <stop offset="100%" stopColor="var(--color-mint-100)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx={C} cy={C} r={196} fill="url(#cm-glow)" />
      <circle cx={C} cy={C} r={188} fill="none" stroke="var(--color-sea-light)" strokeOpacity="0.35" strokeWidth="1.5" />
      <circle cx={C} cy={C} r={172} fill="none" stroke="var(--color-sea-light)" strokeOpacity="0.55" strokeWidth="2" />

      {/* rotating dial: ticks and degree numbers */}
      <g className={animated ? 'compass-ring-spin' : undefined}>
        {ticks.map((d) => {
          const long = d % 30 === 0
          const a = polar(172, d)
          const b = polar(long ? 154 : 164, d)
          return (
            <line
              key={d}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="var(--color-sea-light)"
              strokeOpacity={long ? 0.75 : 0.4}
              strokeWidth={long ? 2 : 1}
            />
          )
        })}
        {numbers.map((d) => {
          const p = polar(138, d)
          return (
            <text
              key={d}
              x={p.x}
              y={p.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="12"
              fontFamily="Space Grotesk, sans-serif"
              fill="var(--color-sea-light)"
              fillOpacity="0.6"
              transform={`rotate(${d} ${p.x} ${p.y})`}
            >
              {d}
            </text>
          )
        })}
        <circle cx={C} cy={C} r={122} fill="none" stroke="var(--color-sea-light)" strokeOpacity="0.35" strokeDasharray="2 6" />
      </g>

      {/* cardinal letters, fixed */}
      {(
        [
          ['N', 0],
          ['E', 90],
          ['S', 180],
          ['W', 270],
        ] as const
      ).map(([l, d]) => {
        const p = polar(180, d)
        return (
          <g key={l}>
            <circle cx={p.x} cy={p.y} r={12} fill="var(--color-mint-50)" />
            <text
              x={p.x}
              y={p.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="15"
              fontWeight="700"
              fontFamily="Space Grotesk, sans-serif"
              fill="var(--color-ink)"
            >
              {l}
            </text>
          </g>
        )
      })}

      {/* compass rose */}
      {[45, 135, 225, 315].map((a) => (
        <RoseArm key={a} angle={a} length={78} width={14} dark="#93c5fd" light="#dbeafe" />
      ))}
      {[0, 90, 180, 270].map((a) => (
        <RoseArm key={a} angle={a} length={112} width={20} dark="var(--color-sea)" light="var(--color-surface)" />
      ))}

      {/* needle */}
      <g className={animated ? 'compass-needle' : undefined}>
        <polygon points={`${C},${C - 132} ${C + 7},${C} ${C - 7},${C}`} fill="var(--color-ink)" />
        <polygon points={`${C},${C + 132} ${C + 7},${C} ${C - 7},${C}`} fill="#6fd39a" />
      </g>
      <circle cx={C} cy={C} r={10} fill="var(--color-surface)" stroke="var(--color-ink)" strokeWidth="3" />
    </svg>
  )
}
