import type { ReactNode } from 'react'
import type { Correction } from '../../types/correction'
import { ACTUALS } from '../../utils/corrections'
import { clock } from '../../utils/report'

/** 고친 구간이나 고치자고 제안하는 구간 */
export default function CorrectionList({ items, action }: { items: Correction[]; action?: (item: Correction) => ReactNode }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((c) => (
        <li key={c.startSec} className="flex min-h-12 items-center gap-3 py-1.5 text-sm">
          <span aria-hidden="true" className={`size-3 shrink-0 rounded-full ${ACTUALS[c.actual].fill}`} />
          <span className="min-w-0 flex-1">
            <b className="block">{ACTUALS[c.actual].label}</b>
            <span className="text-muted">{clock(c.startSec)} ~ {clock(c.endSec)}</span>
          </span>
          {action?.(c)}
        </li>
      ))}
    </ul>
  )
}
