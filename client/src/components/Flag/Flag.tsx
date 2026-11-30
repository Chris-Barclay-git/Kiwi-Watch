import { FLAGS, hasFlag } from '../../data/countries'

interface FlagProps {
  country: string
  height: number
  x?: number // where to draw it, when it's on the map
  y?: number
}

// A little country flag. It's a picture rather than an emoji,
// because Chrome on Windows shows flag emoji as letters.
export function Flag({ country, height, x, y }: FlagProps) {
  if (!hasFlag(country)) {
    return null
  }

  const FlagPicture = FLAGS[country]
  return (
    <FlagPicture
      x={x}
      y={y}
      width={height * 1.5}
      height={height}
      aria-hidden="true"
    />
  )
}
