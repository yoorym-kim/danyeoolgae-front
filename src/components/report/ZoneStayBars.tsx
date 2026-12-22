import type { ZoneStay } from '../../types/report'
import { duration } from '../../utils/report'

export default function ZoneStayBars({ zones }: { zones: ZoneStay[] }) {
  const max = Math.max(...zones.map((z) => z.seconds), 1)
  return (
    <ul className="space-y-2">
      {[...zones].sort((a, b) => b.seconds - a.seconds).map((z) => (
        <li key={z.zone} className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="font-medium">{z.zone}</span>
            <span className="text-gray-600">{duration(z.seconds)}</span>
          </div>
          <div aria-hidden="true" className="h-3 bg-gray-100">
            <div className="h-full rounded-r bg-amber-600" style={{ width: `${(z.seconds / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}
