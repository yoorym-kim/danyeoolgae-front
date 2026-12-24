import type { ReactNode } from 'react'

export interface ChartPoint {
  label: string
  value: number | null
}

interface Props {
  title: ReactNode
  hint: string
  /** 세로축 눈금. 위에서 아래로 */
  ticks: number[]
  format: (value: number) => string
  points: ChartPoint[]
  /** 짙게 보여 줄 칸 */
  shown: number | undefined
  onShow: (index: number | undefined) => void
  /** 메모지 안에 상자 없이 그린다 */
  note?: boolean
  children: ReactNode
}

/** 추세 그래프의 상자, 눈금, 날짜. 같은 값은 아래 표에도 있어 화면 낭독기에는 읽히지 않는다. */
export default function ChartCard({ title, hint, ticks, format, points, shown, onShow, note = false, children }: Props) {
  // 좁은 화면에서는 날짜를 하나씩 건너뛰어 겹치지 않게 한다.
  const skipped = (i: number) => (points.length - 1 - i) % 2 === 1 && (points.length > 8 ? 'invisible' : 'max-sm:invisible')
  return (
    <figure className={`flex h-full flex-col gap-2 ${note ? '' : 'card p-5.5 pb-4'}`}>
      <figcaption className="space-y-0.5">
        <span className="heading block">{title}</span>
        <span className="block text-[0.8125rem] font-medium text-muted">{hint}</span>
      </figcaption>
      <div aria-hidden="true" className={`flex gap-2 pt-9 ${note ? 'flex-1' : 'mt-auto'}`}>
        <div className="mb-6.5 flex shrink-0 flex-col justify-between text-right text-xs leading-none font-medium whitespace-nowrap text-muted">
          {ticks.map((v) => <span key={v} className="-my-1.5">{format(v)}</span>)}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="relative min-h-40 flex-1" onPointerLeave={() => onShow(undefined)}>
            {ticks.map((v, i) => <div key={v} className={`absolute inset-x-0 h-px ${note ? 'bg-note-line/40' : 'bg-line'}`} style={{ top: `${(i / (ticks.length - 1)) * 100}%` }} />)}
            {children}
            {/* 점보다 넓은 칸 전체를 가리키거나 눌러도 값이 보인다. */}
            <div className="absolute inset-0 flex">
              {points.map((p, i) => <div key={p.label} onPointerEnter={() => onShow(i)} onPointerDown={() => onShow(i)} className="flex-1" />)}
            </div>
          </div>
          <div className="mt-2.5 flex h-4 text-xs text-muted">
            {points.map((p, i) => (
              <span key={p.label} className={`flex w-0 flex-1 justify-center whitespace-nowrap ${shown === i ? 'font-bold text-ink' : `font-medium ${skipped(i) || ''}`}`}>{p.label}</span>
            ))}
          </div>
        </div>
      </div>
    </figure>
  )
}

/** 고른 칸의 값을 적는 검은 말풍선. 양 끝에서는 안쪽으로 붙는다. */
export function ValuePill({ x, top, children }: { x: number; top: number; children: ReactNode }) {
  return (
    <span className="pointer-events-none absolute z-1 -mt-3 rounded-full bg-ink px-2.5 py-1 text-[0.8125rem] leading-none font-bold whitespace-nowrap text-white" style={{ left: `${x}%`, top: `${top}%`, transform: `translate(${x > 85 ? -75 : x < 15 ? -25 : -50}%, -100%)` }}>
      {children}
    </span>
  )
}
