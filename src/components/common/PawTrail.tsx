import { DOG_PAW, CAT_PAW } from './petPixels'
import Pixels from './Pixels'

const STEPS = [0, 1, 2, 3, 4, 5]
const PERIOD = 2.4

/** 강아지와 고양이가 나란히 걸어간 발자국이 한 걸음씩 찍혔다 옅어진다. 장식이라 뜻은 옆에 글자로 적는다. */
export default function PawTrail({ className = 'h-12' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 72 20" className={className}>
      {STEPS.map((i) => (
        <g key={i} className="animate-[step_2.4s_steps(1)_infinite_both] motion-reduce:animate-none" style={{ animationDelay: `${(i * PERIOD) / 12}s` }}>
          <Pixels rows={DOG_PAW} colors={{ '#': 'var(--color-grape)' }} x={i * 12} y={i % 2 ? 0 : 3} />
          <Pixels rows={CAT_PAW} colors={{ '#': 'var(--color-edge)' }} x={i * 12 + 4} y={i % 2 ? 12 : 14} />
        </g>
      ))}
    </svg>
  )
}
