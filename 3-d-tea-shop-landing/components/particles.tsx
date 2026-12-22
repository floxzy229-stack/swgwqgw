import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils'
import { Star } from './brand'
import './particles.css'

const leaves = [
  [5, 18, 36, 49], [16, 76, 27, 136], [3, 59, 24, 75], [42, 13, 22, 100],
  [54, 35, 36, 98], [49, 83, 39, 18], [94, 21, 25, 66], [93, 74, 50, 137],
]
const stars = [
  [7, 33, 18], [14, 19, 9], [20, 85, 22], [36, 15, 10], [44, 26, 17],
  [48, 57, 11], [49, 44, 25], [9, 69, 13], [56, 21, 15], [58, 45, 12],
  [85, 18, 23], [88, 61, 13], [94, 52, 22], [82, 78, 17], [62, 84, 11], [38, 90, 16],
]

function place([x, y, size, angle]: number[], i: number): CSSProperties {
  return {
    left: `${x}%`, top: `${y}%`, width: size,
    '--tilt': `${angle ?? 0}deg`, '--lag': `${-((i * 3.23) % 7)}s`, '--pace': `${6 + (i % 5) * 1.3}s`,
  } as CSSProperties
}

export function Particles({ night = false }: { night?: boolean }) {
  return (
    <div className={cn('particles', night && 'night-particles')} aria-hidden="true">
      {!night && leaves.map((leaf, i) => <span key={i} className="drift-leaf" style={place(leaf, i)} />)}
      {stars.map((star, i) => <span key={i} style={place(star, i)} className="glimmer"><Star /></span>)}
      {Array.from({ length: 38 }, (_, i) => (
        <span className="pollen" key={i} style={place([(37 * i + 7) % 100, (i * 73 + 17) % 100, (i % 4) + 2], i)} />
      ))}
    </div>
  )
}

export function Burst() {
  return (
    <div className="burst" aria-hidden="true">
      {Array.from({ length: 26 }, (_, i) => (
        <span key={i} style={{ '--ray': `${i * 137.5}deg`, '--distance': `${70 + (i * 31) % 112}px`, animationDelay: `${(i % 5) * .04}s` } as CSSProperties}>
          <Star />
        </span>
      ))}
    </div>
  )
}
