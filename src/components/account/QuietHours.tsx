import type { NotificationSettings } from '../../types/notification'
import { HALF_HOURS, timeLabel } from '../../utils/notification'

type Quiet = Pick<NotificationSettings, 'quietStart' | 'quietEnd'>

interface Props extends Quiet {
  disabled: boolean
  onChange: (quiet: Quiet) => void
}

/** 푸시를 미루는 시간. 켜면 밤 10시부터 아침 8시까지로 시작한다. */
export default function QuietHours({ quietStart, quietEnd, disabled, onChange }: Props) {
  const picker = (label: string, value: string, other: string, change: (value: string) => void) => (
    <label className="text-sm font-medium">
      {label}
      <select aria-label={`조용한 시간 ${label}`} value={value} disabled={disabled} onChange={(e) => change(e.target.value)} className="field mt-1.5">
        {[...new Set([...HALF_HOURS, value])].sort().map((time) => <option key={time} value={time} disabled={time === other}>{timeLabel(time)}</option>)}
      </select>
    </label>
  )
  return (
    <div className="py-3">
      <label className="flex cursor-pointer items-center gap-3">
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">조용한 시간</span>
          <span className="block text-sm text-muted">이때는 푸시를 미뤘다가 끝나면 모아서 보내요</span>
        </span>
        <input type="checkbox" checked={!!quietStart} disabled={disabled} onChange={(e) => onChange(e.target.checked ? { quietStart: '22:00', quietEnd: '08:00' } : { quietStart: null, quietEnd: null })} />
      </label>
      {quietStart && quietEnd && (
        <div className="mt-3 grid grid-cols-2 gap-3">
          {picker('시작', quietStart, quietEnd, (value) => onChange({ quietStart: value, quietEnd }))}
          {picker('끝', quietEnd, quietStart, (value) => onChange({ quietStart, quietEnd: value }))}
        </div>
      )}
    </div>
  )
}
