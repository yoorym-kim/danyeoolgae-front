import type { ZoneStay } from '../../types/report'
import { duration, percent } from '../../utils/report'

function Row({ name, seconds, total, fill }: { name: string; seconds: number; total: number; fill: string }) {
  return (
    <li className="space-y-1">
      <div className="flex justify-between gap-3 text-sm">
        <span className="font-medium">{name}</span>
        <span className="shrink-0 text-mauve">{duration(seconds)} · {percent(seconds / total)}</span>
      </div>
      <div aria-hidden="true" className="h-3.5 rounded-full bg-plum-soft">
        <div className={`h-full rounded-full ${fill}`} style={{ width: percent(seconds / total) }} />
      </div>
    </li>
  )
}

/** 지정한 구역은 오래 머문 순서로, 그 밖의 시간은 항상 마지막에 둔다. */
export default function ZoneStayBars({ zones, otherSec }: { zones: ZoneStay[]; otherSec: number | null }) {
  const total = Math.max(zones.reduce((sum, z) => sum + z.seconds, 0) + (otherSec ?? 0), 1)
  return (
    <>
      <ul className="space-y-4">
        {[...zones].sort((a, b) => b.seconds - a.seconds).map((z) => (
          <Row key={z.zone} name={z.zone} seconds={z.seconds} total={total} fill="bg-plum/70" />
        ))}
        {otherSec !== null && <Row name="그 외 장소" seconds={otherSec} total={total} fill="bg-edge/60" />}
      </ul>
      {otherSec !== null && <p className="text-xs text-mauve">그 외 장소에는 지정한 구역 밖에 있던 시간과 화면에 보이지 않은 시간이 들어 있어요.</p>}
    </>
  )
}
