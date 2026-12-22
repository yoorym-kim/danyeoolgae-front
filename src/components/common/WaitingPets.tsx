import { SITTING_CAT, SITTING_DOG } from './petPixels'
import Pixels from './Pixels'

const INK = 'var(--color-ink)'
const BASE = { k: INK, w: '#fff', p: 'var(--color-peach)', r: '#f58a96' }
const DOG = { ...BASE, f: '#fff6e6', a: '#c99a6b', b: 'var(--color-grape)', y: 'var(--color-butter)' }
const CAT = { ...BASE, f: '#ffcf8f', a: '#ffb3a8', s: '#e89a4f', b: '#7ccba0', y: 'var(--color-butter)' }
const SPARKLE = ['..#..', '..#..', '#####', '..#..', '..#..']
const DOG_TAIL = ['..kkk', '.kffk', '.kffk', 'kffk.', 'kffk.', 'kfk..', 'kk...']
const CAT_TAIL = ['kfk..', 'ksk..', 'kfk..', 'kffkk', '.kssk', '..kk.']

/** 창틀의 고양이와 러그 위 강아지가 함께 기다리는 모습. 장식용 점 그림이라 화면 낭독기에는 읽히지 않는다. */
export default function WaitingPets({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 86 48" className={className} shapeRendering="crispEdges">
      {/* 창문: 하늘, 해, 구름, 언덕, 창틀 */}
      <path d="M5 1h42v1h1v33H4V2h1z" fill={INK} />
      <path d="M5 2h42v32H5z" fill="var(--color-ivory)" />
      <path d="M8 5h36v27H8z" fill="#c6e6fb" />
      <path d="M36 8h4v1h1v4h-1v1h-4v-1h-1v-4h1z" fill="var(--color-butter)" />
      <path d="M11 8h5v1h2v2h-9v-2h2zM34 19h6v1h2v2h-10v-2h2z" fill="#fff" />
      <path d="M8 27h3v-1h6v1h10v-1h4v-1h7v1h6v6H8z" fill="#a9dfc0" />
      <path d="M31 5h2v27h-2z" fill="var(--color-ivory)" />
      <path d="M2 34h48v4H2z" fill={INK} />
      <path d="M3 35h46v2H3z" fill="var(--color-ivory)" />
      <Pixels rows={SITTING_CAT} colors={CAT} x={9} y={12} />
      <Pixels rows={CAT_TAIL} colors={CAT} x={28} y={34} />
      {/* 러그 */}
      <path d="M50 42h32v1h2v1h1v2h-1v1h-2v1H50v-1h-2v-1h-1v-2h1v-1h2z" fill="var(--color-butter)" />
      <path d="M53 44h26v1h2v1H51v-1h2z" fill="#fff" opacity=".55" />
      <g className="animate-[wag_1s_steps(1)_infinite] motion-reduce:animate-none"><Pixels rows={DOG_TAIL} colors={DOG} x={74} y={34} /></g>
      <Pixels rows={SITTING_DOG} colors={DOG} x={53} y={21} />
      {[[52, 5], [77, 11], [66, 2]].map(([x, y], i) => (
        <g key={x} className="animate-[twinkle_2.4s_steps(1)_infinite] motion-reduce:animate-none" style={{ animationDelay: `${i * 0.8}s` }}>
          <Pixels rows={SPARKLE} colors={{ '#': i === 1 ? 'var(--color-butter)' : '#fff' }} x={x} y={y} />
        </g>
      ))}
    </svg>
  )
}
