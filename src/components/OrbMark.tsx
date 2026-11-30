interface Props {
  size?: number
  /** Slow rotation, used for the large landing-page orb */
  animated?: boolean
  className?: string
}

/**
 * ApnoTak's logo: a glass orb, the "compass" that points the way home.
 * Dark glass in dark mode, frosted pearl in light mode.
 */
export default function OrbMark({ size = 360, animated = false, className = '' }: Props) {
  const small = size <= 96
  const dark = small ? '/orb-128.png' : '/orb.webp'
  const light = small ? '/orb-light-128.png' : '/orb-light.webp'
  const base = `select-none rounded-full ${animated ? 'orb-spin orb-glow' : ''} ${small ? 'ring-1 ring-line' : ''} ${className}`
  return (
    <>
      <img src={light} width={size} height={size} alt="ApnoTak logo" draggable={false} className={`${base} dark:hidden`} />
      <img src={dark} width={size} height={size} alt="ApnoTak logo" draggable={false} className={`${base} hidden dark:block`} />
    </>
  )
}
