import type { ZoneStay } from '../../types/report'
import { duration, percent } from '../../utils/report'
import Icon from '../common/Icon'

const PAWS = 10

/** 발자국 하나가 10%. 조금이라도 머물렀으면 하나는 칠한다. */
function Row({ name, seconds, total, number, soft }: { name: string; seconds: number; total: number; number?: number; soft?: boolean }) {
  const ratio = seconds / total
  const filled = seconds ? Math.max(Math.round(ratio * PAWS), 1) : 0
  return (
    <li className="space-y-1.5">
      <div className="flex justify-between gap-3 text-sm">
        <span className="font-semibold">{number !== undefined && `${number}. `}{name}</span>
        <span className="shrink-0 text-muted">{duration(seconds)} · <b className="text-ink">{percent(ratio)}</b></span>
      </div>
      <div aria-hidden="true" className="flex gap-1">
        {Array.from({ length: PAWS }, (_, i) => <Icon key={i} name="pet" className={`size-6 ${i >= filled ? 'text-line' : soft ? 'text-edge' : 'text-grape'}`} />)}
      </div>
    </li>
  )
}

interface Props {
  zones: ZoneStay[]
  otherSec: number | null
  /** 구역 그림에 적힌 번호 */
  numberOf: (zone: string) => number | undefined
}

/** 지정한 구역은 오래 머문 순서로, 그 밖의 시간은 항상 마지막에 둔다. */
export default function ZoneStayBars({ zones, otherSec, numberOf }: Props) {
  const total = Math.max(zones.reduce((sum, z) => sum + z.seconds, 0) + (otherSec ?? 0), 1)
  return (
    <div className="space-y-4">
      <ul className="space-y-4">
        {[...zones].sort((a, b) => b.seconds - a.seconds).map((z) => (
          <Row key={z.zone} name={z.zone} seconds={z.seconds} total={total} number={numberOf(z.zone)} />
        ))}
        {otherSec !== null && <Row name="그 외 장소" seconds={otherSec} total={total} soft />}
      </ul>
      <p className="text-xs text-muted">발자국 하나가 약 10%예요.{otherSec !== null && ' 그 외 장소에는 지정한 구역 밖에 있던 시간과 화면에 보이지 않은 시간이 들어 있어요.'}</p>
    </div>
  )
}
