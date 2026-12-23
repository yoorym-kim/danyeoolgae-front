const SIZE = 236
const C = SIZE / 2
const R = C - 17
/** 0점은 왼쪽 아래, 100점은 오른쪽 아래. 240도를 쓴다. */
const at = (value: number) => {
  const angle = ((150 + 2.4 * value) * Math.PI) / 180
  return [C + R * Math.cos(angle), C + R * Math.sin(angle)]
}
const arc = (from: number, to: number) => {
  const [x1, y1] = at(from)
  const [x2, y2] = at(to)
  return `M${x1} ${y1}A${R} ${R} 0 0 1 ${x2} ${y2}`
}
// 등급이 바뀌는 35점과 60점(백엔드 AnxietyScorer)에서 끊는다. 둥근 끝이 겹치지 않게 조금씩 띄운다.
const BANDS = [
  { d: arc(0, 32), className: 'stroke-[#bfe3c6]' },
  { d: arc(38, 57), className: 'stroke-[#f9e3a0]' },
  { d: arc(63, 100), className: 'stroke-[#f8b9b0]' },
]

/** 불안지수 눈금. 띠의 색은 안정, 경미, 불안 구간이고 값은 가운데 숫자로도 읽을 수 있다. */
export default function ScoreGauge({ value, children }: { value: number; children?: React.ReactNode }) {
  const [x, y] = at(value)
  return (
    <div className="relative h-52 w-59 shrink-0">
      <svg aria-hidden="true" viewBox={`0 0 ${SIZE} 208`} className="size-full fill-none">
        {BANDS.map((b) => <path key={b.d} d={b.d} strokeWidth="15" strokeLinecap="round" className={b.className} />)}
        <circle cx={x} cy={y} r="13" strokeWidth="4" className="fill-ink stroke-white" />
        {[0, 100].map((v) => <text key={v} x={at(v)[0]} y={at(v)[1] + 27} textAnchor="middle" className="fill-muted text-xs font-semibold">{v}</text>)}
      </svg>
      <div className="absolute inset-x-0 top-13 flex flex-col items-center">
        <span className="text-sm font-semibold text-muted">불안지수</span>
        <span className="font-display text-7xl leading-none tracking-tighter">{value}</span>
        <span className="mt-2">{children}</span>
      </div>
    </div>
  )
}
