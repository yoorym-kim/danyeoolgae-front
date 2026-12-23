import { useEffect, useState } from 'react'
import { sceneAt, STILL_FRAME, START_AFTER_BYE, TICK_MS } from '../../utils/homeScene'
import Pixels from './Pixels'
import { CAT, CAT_COLORS, DOG, DOG_COLORS, OWNER, OWNER_COLORS, type Sprite } from './scenePixels'

const INK = '#2d2140'
const sprite = ({ x, y, rows }: Sprite, colors: Record<string, string>) => <Pixels rows={rows} colors={colors} x={x} y={y} />

// 움직일 때마다 점을 다시 계산하지 않게 그림은 한 번만 만든다.
const DOGS = { sit: DOG.sit.map((s) => sprite(s, DOG_COLORS)), run: DOG.run.map((s) => sprite(s, DOG_COLORS)), nap: DOG.nap.map((s) => sprite(s, DOG_COLORS)) }
const CATS = { sit: CAT.sit.map((s) => sprite(s, CAT_COLORS)), nap: CAT.nap.map((s) => sprite(s, CAT_COLORS)) }
const OWNERS = OWNER.map((s) => sprite(s, OWNER_COLORS))

const box = (x: number, y: number, width: number, height: number, fill: string) => <rect key={`${x}-${y}-${fill}`} x={x} y={y} width={width} height={height} fill={fill} />
const ROOM = (
  <>
    {box(2, 22, 172, 92, INK)}
    {box(3, 23, 170, 64, '#fff4d6')}
    {Array.from({ length: 14 }, (_, i) => box(8 + i * 12, 23, 1, 64, '#ffedc2'))}
    {box(3, 87, 170, 26, '#e9c79a')}
    {box(3, 86, 170, 2, '#fff')}
    {[95, 103, 111].map((y) => box(3, y, 170, 1, '#d9b382'))}
    {box(118, 30, 34, 26, INK)}
    {box(120, 32, 30, 22, '#bfe4fb')}
    {box(134, 32, 2, 22, '#fff')}
    {box(120, 42, 30, 2, '#fff')}
    {box(70, 30, 14, 12, INK)}
    {box(71, 31, 12, 10, '#fff')}
    {box(75, 34, 4, 4, '#ff94a8')}
    {box(66, 101, 84, 8, '#b9a6f2')}
    {box(70, 99, 76, 12, '#b9a6f2')}
    {box(72, 101, 72, 8, '#d9ccff')}
  </>
)
const DOOR_FRAME = box(9, 31, 36, 57, INK)
const OPEN_DOOR = <>{DOOR_FRAME}{box(11, 33, 32, 55, '#a9d8f5')}{box(11, 70, 32, 18, '#a8dba0')}{box(43, 31, 6, 57, INK)}{box(44, 32, 4, 55, '#c79a6b')}</>
const CLOSED_DOOR = <>{DOOR_FRAME}{box(11, 33, 32, 55, '#c79a6b')}{box(15, 38, 24, 18, '#b58658')}{box(15, 61, 24, 21, '#b58658')}{box(37, 59, 3, 3, '#ffd95a')}</>
const BALL = <><path d="M1 0h5v1h1v5H6v1H1V6H0V1h1z" fill={INK} /><path d="M1 1h5v5H1z" fill="#ff7f96" /><path d="M2 2h2v1H2z" fill="#fff" /></>
const ZZZ = [0, 1, 2].map((i) => {
  const n = 3 + i
  return <path key={i} transform={`translate(${i * 5} ${-i * 6})`} d={`M0 0h${n}v1h-${n}zM0 ${n - 1}h${n}v1h-${n}z${Array.from({ length: n - 2 }, (_, j) => `M${n - 2 - j} ${j + 1}h1v1h-1z`).join('')}`} fill="var(--color-grape)" />
})

function Say({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M1 0h44v1h1v13h-1v1H16v3h-2v-1h-2v-2H1v-1H0V1h1z" fill={INK} />
      <path d="M1 1h44v13H15v2h-1v-1h-1v-1H1z" fill="#fff" />
      <text x="23" y="10.5" textAnchor="middle" fill={INK} className="font-display text-[8.5px]">{children}</text>
    </g>
  )
}

/**
 * 주인이 다녀온다고 인사하고 나가면 둘이 배웅하고, 그 뒤로는 집에서 놀다 쉬기를 되풀이한다.
 * 장식이라 화면 낭독기에는 읽히지 않고, 움직임 줄이기를 켜면 멈춘 그림을 보여 준다.
 */
export default function HomeScene({ className = '', bye = false }: { className?: string; bye?: boolean }) {
  const [seconds, setSeconds] = useState(bye ? 0 : START_AFTER_BYE)
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    if (still) return
    const timer = setInterval(() => setSeconds((s) => s + TICK_MS / 1000), TICK_MS)
    return () => clearInterval(timer)
  }, [still])
  const { doorOpen, owner, dog, cat, ball, sleeping, says } = sceneAt(still ? STILL_FRAME : seconds)

  return (
    <svg aria-hidden="true" viewBox="1 21 174 94" className={className} shapeRendering="crispEdges">
      {ROOM}
      {doorOpen ? OPEN_DOOR : CLOSED_DOOR}
      {owner && <g transform={`translate(${owner.x} 31)`}>{OWNERS[owner.frame]}</g>}
      <g transform={`translate(${cat.x} ${cat.y})`}>{CATS[cat.pose][cat.frame]}</g>
      <g transform={dog.flip ? `translate(${dog.x + 52} ${dog.y}) scale(-1 1)` : `translate(${dog.x} ${dog.y})`}>{DOGS[dog.pose][dog.frame]}</g>
      {ball && <g transform={`translate(${ball.x} ${ball.y})`}>{BALL}</g>}
      {!!sleeping && [[70, 84], [126, 76]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}>{ZZZ.slice(0, sleeping)}</g>)}
      {says.dog && <Say x={70} y={43}>다녀와멍!</Say>}
      {says.cat && <Say x={121} y={36}>다녀와냥!</Say>}
      {/* 문밖으로 나가는 주인이 방 밖에 보이지 않게 테두리를 다시 그린다. */}
      <path d="M2 22h1v92H2z" fill={INK} />
    </svg>
  )
}
