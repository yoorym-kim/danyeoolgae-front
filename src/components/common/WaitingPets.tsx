import { CAT, CAT_TAIL, DOG, DOG_TAIL, HEART } from './petPixels'
import Pixels from './Pixels'

const BASE = { k: '#2d2140', w: '#fff', p: '#ffa9bd', r: '#ff7f96', y: 'var(--color-butter)' }
const DOG_COLORS = { ...BASE, f: '#f7c67d', a: '#e09a4d', l: '#fff0d2', b: 'var(--color-grape)' }
const CAT_COLORS = { ...BASE, f: '#e2dfee', a: '#8f88ad', b: '#6fb1ff' }
const HEARTS = [[-4, 7], [37, 1], [80, 8]]

/** 아기 고양이와 강아지가 나란히 앉아 가족을 기다리는 모습. 장식용 점 그림이라 화면 낭독기에는 읽히지 않는다. */
export default function WaitingPets({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="-6 0 96 46" className={className} shapeRendering="crispEdges">
      {/* 러그 */}
      <path d="M9 36h66v1h4v1h2v1h1v3h-1v1h-2v1h-4v1H9v-1H5v-1H3v-1H2v-3h1v-1h2v-1h4z" fill="var(--color-butter)" />
      <path d="M11 38h62v1h4v3h-4v1H11v-1H7v-3h4z" fill="#fff" opacity=".45" />
      <g className="animate-[wag_1.6s_steps(1)_infinite] motion-reduce:animate-none"><Pixels rows={CAT_TAIL} colors={CAT_COLORS} x={32} y={27} /></g>
      <Pixels rows={CAT} colors={CAT_COLORS} x={6} y={6} />
      <g className="animate-[wag_0.6s_steps(1)_infinite] motion-reduce:animate-none"><Pixels rows={DOG_TAIL} colors={DOG_COLORS} x={71} y={22} /></g>
      <Pixels rows={DOG} colors={DOG_COLORS} x={44} y={4} />
      {HEARTS.map(([x, y], i) => (
        <g key={x} className="animate-[float_2.4s_steps(1)_infinite] motion-reduce:animate-none" style={{ animationDelay: `${i * -0.8}s` }}>
          <Pixels rows={HEART} colors={{ '#': '#ff94a8' }} x={x} y={y} />
        </g>
      ))}
    </svg>
  )
}
