import type { ZoneStay } from '../../types/report'
import { duration, percent } from '../../utils/report'
import { OTHER_COLOR, zoneColor } from '../../utils/zones'

const SIZE = 128
const R = 50

interface Props {
  zones: ZoneStay[]
  otherSec: number | null
  /** 구역 그림에서의 순서. 그림과 같은 색과 번호를 쓴다 */
  indexOf: (zone: string) => number
}

/** 머문 시간의 비율. 지정한 구역은 오래 머문 순서로, 그 밖의 시간은 항상 마지막에 둔다. */
export default function ZoneStayDonut({ zones, otherSec, indexOf }: Props) {
  const rows = [
    ...[...zones].sort((a, b) => b.seconds - a.seconds).map((z) => {
      const i = indexOf(z.zone)
      return { name: i < 0 ? z.zone : `${i + 1}. ${z.zone}`, short: z.zone, seconds: z.seconds, color: i < 0 ? OTHER_COLOR : zoneColor(i) }
    }),
    ...(otherSec === null ? [] : [{ name: '그 외 장소', short: '그 외', seconds: otherSec, color: OTHER_COLOR }]),
  ]
  const total = Math.max(rows.reduce((sum, r) => sum + r.seconds, 0), 1)
  const longest = rows.reduce((a, b) => (b.seconds > a.seconds ? b : a))
  const starts = rows.map((_, i) => rows.slice(0, i).reduce((sum, r) => sum + r.seconds, 0) / total)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
        <div aria-hidden="true" className="relative size-32 shrink-0">
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="size-full -rotate-90 fill-none">
            {rows.map((r, i) => r.seconds > 0 && (
              // 조각 사이를 1%쯤 띄운다. 아주 짧은 조각도 보이게 최소 길이를 둔다.
              <circle key={r.name} cx={SIZE / 2} cy={SIZE / 2} r={R} pathLength="100" strokeWidth="24" stroke={r.color} strokeDasharray={`${Math.max((r.seconds / total) * 100 - (rows.length > 1 ? 1.2 : 0), 0.8)} 100`} strokeDashoffset={-starts[i] * 100} />
            ))}
          </svg>
          <p className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-xl leading-tight">{percent(longest.seconds / total)}</span>
            <span className="max-w-18 truncate text-xs font-semibold text-muted">{longest.short}</span>
          </p>
        </div>
        <ul className="min-w-44 flex-1 space-y-2.5 text-sm">
          {rows.map((r) => (
            <li key={r.name} className="flex items-center gap-2">
              <span aria-hidden="true" className="size-3 shrink-0 rounded-full" style={{ background: r.color }} />
              <span className="min-w-0 flex-1 font-semibold">{r.name}</span>
              <span className="shrink-0 text-muted">{duration(r.seconds)} · <b className="text-ink">{percent(r.seconds / total)}</b></span>
            </li>
          ))}
        </ul>
      </div>
      {otherSec !== null && <p className="text-xs text-muted">그 외 장소에는 지정한 구역 밖에 있던 시간과 화면에 보이지 않은 시간이 들어 있어요.</p>}
    </div>
  )
}
