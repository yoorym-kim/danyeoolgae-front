import { useState } from 'react'

const COLORS = {
  anxiety: { stroke: 'stroke-line-anxiety', dot: 'bg-line-anxiety' },
  stable: { stroke: 'stroke-line-stable', dot: 'bg-line-stable' },
  onset: { stroke: 'stroke-line-onset', dot: 'bg-line-onset' },
}

interface Props {
  title: string
  hint: string
  color: keyof typeof COLORS
  points: { label: string; value: number | null }[]
  max: number
  format: (value: number) => string
}

/** 지표 하나의 변화를 보여 주는 선. 빈 구간은 점선으로 잇는다. 같은 값은 아래 표에도 있다. */
export default function LineChart({ title, hint, color, points, max, format }: Props) {
  const [active, setActive] = useState<number>()
  const { stroke, dot } = COLORS[color]
  // 칸의 가운데에 점을 둔다. 단위는 그림 크기에 대한 %다.
  const at = points.flatMap((p, i) => (p.value === null ? [] : [{ i, value: p.value, x: ((i + 0.5) / points.length) * 100, y: 100 - (p.value / max) * 100 }]))
  const last = at.at(-1)
  const shown = active ?? last?.i
  const current = at.find((p) => p.i === shown)
  // 좁은 화면에서는 날짜를 하나씩 건너뛰어 겹치지 않게 한다.
  const skipped = (i: number) => (points.length - 1 - i) % 2 === 1 && (points.length > 8 ? 'invisible' : 'max-sm:invisible')

  return (
    <figure className="card flex h-full flex-col gap-3 p-5">
      <figcaption>
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className={`h-1.5 w-5 rounded-full ${dot}`} />
          <span className="heading">{title}</span>
        </span>
        <span className="block text-xs text-mauve">{hint}</span>
      </figcaption>
      <div aria-hidden="true" className="mt-auto">
        <p className="h-6 text-sm text-mauve">
          {shown !== undefined && (
            <>{points[shown].label} <strong className="text-base text-plum">{current ? format(current.value) : '기록 없음'}</strong></>
          )}
        </p>
        <div className="flex gap-2 pt-3">
          <div className="flex h-36 w-9 shrink-0 flex-col justify-between text-right text-[11px] leading-none whitespace-nowrap text-mauve">
            {[max, max / 2, 0].map((v) => <span key={v} className="-my-1.5">{format(v)}</span>)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="relative h-36" onPointerLeave={() => setActive(undefined)}>
              {['top-0', 'top-1/2', 'bottom-0'].map((pos) => <div key={pos} className={`absolute inset-x-0 h-px bg-line ${pos}`} />)}
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={`absolute inset-0 size-full overflow-visible fill-none ${stroke}`} strokeLinecap="round">
                {at.slice(1).map((p, n) => {
                  const from = at[n]
                  const gap = p.i - from.i > 1
                  return <line key={p.i} x1={from.x} y1={from.y} x2={p.x} y2={p.y} vectorEffect="non-scaling-stroke" strokeWidth={gap ? 1.5 : 2.5} strokeDasharray={gap ? '2 6' : undefined} />
                })}
              </svg>
              {at.map((p) => (
                <span key={p.i} className={`absolute -translate-1/2 rounded-full ring-2 ring-white ${dot} ${p.i === shown ? 'size-4' : 'size-2.5'}`} style={{ left: `${p.x}%`, top: `${p.y}%` }} />
              ))}
              {/* 점보다 넓은 칸 전체를 가리키거나 눌러도 값이 보인다. */}
              <div className="absolute inset-0 flex">
                {points.map((p, i) => (
                  <div key={p.label} onPointerEnter={() => setActive(i)} onPointerDown={() => setActive(i)} className={`flex-1 rounded ${active === i ? 'bg-plum/5' : ''}`} />
                ))}
              </div>
            </div>
            <div className="mt-2 flex text-[11px] text-mauve">
              {points.map((p, i) => (
                <span key={p.label} className={`flex w-0 flex-1 justify-center whitespace-nowrap ${skipped(i) || ''}`}>{p.label}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </figure>
  )
}
