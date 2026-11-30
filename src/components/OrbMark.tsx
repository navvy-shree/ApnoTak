interface Props {
  size?: number
  /** Slow rotation, used for the large landing-page orb */
  animated?: boolean
  className?: string
}

/** ApnoTak's logo: a glass orb, the "compass" that points the way home. */
export default function OrbMark({ size = 360, animated = false, className = '' }: Props) {
  const src = size <= 96 ? '/orb-128.png' : '/orb.webp'
  return (
    <img
      src={src}
      width={size}
      height={size}
      alt="ApnoTak logo"
      draggable={false}
      className={`select-none rounded-full ${animated ? 'orb-spin orb-glow' : ''} ${className}`}
    />
  )
}
