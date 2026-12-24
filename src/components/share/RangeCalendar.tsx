import { useState } from 'react'
import { useProgress } from '../../hooks/usePets'
import { gradeByIndex, monthDays, monthOf, pickDay, shiftMonth } from '../../utils/calendar'
import { GRADES } from '../../utils/report'
import Icon from '../common/Icon'

const DOT = { STABLE: 'bg-act-rest', MILD: 'bg-act-move', ANXIOUS: 'bg-act-pacing' }
const LEGEND = ['STABLE', 'MILD', 'ANXIOUS'] as const

interface Props {
  petId: number
  from: string
  to: string
  today: string
  onChange: (from: string, to: string) => void
}

/** 날짜 두 개를 눌러 기간을 고른다. 외출 기록이 있는 날에는 그날의 등급 색으로 점을 찍는다. */
export default function RangeCalendar({ petId, from, to, today, onChange }: Props) {
  const [month, setMonth] = useState(() => monthOf(to || today))
  const [start, setStart] = useState<string>()
  const days = monthDays(month)
  const progress = useProgress(petId, `${month}-01`, days.at(-1)!, 'DAY')
  const points = new Map(progress.data?.points.map((p) => [p.date, p]))
  const [year, monthNumber] = month.split('-').map(Number)

  const pick = (day: string) => {
    const next = pickDay(start, day)
    setStart(next.start)
    onChange(next.from, next.to)
  }

  return (
    <div className="inset space-y-3 p-4">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => setMonth(shiftMonth(month, -1))} aria-label="이전 달" className="flex size-11 items-center justify-center rounded-full hover:bg-white/70"><Icon name="left" className="size-5" /></button>
        <p aria-live="polite" className="font-bold">{year}년 {monthNumber}월</p>
        <button type="button" onClick={() => setMonth(shiftMonth(month, 1))} disabled={month >= monthOf(today)} aria-label="다음 달" className="flex size-11 items-center justify-center rounded-full enabled:hover:bg-white/70 disabled:opacity-30"><Icon name="right" className="size-5" /></button>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-sm">
        {['일', '월', '화', '수', '목', '금', '토'].map((d) => <span key={d} aria-hidden="true" className="pb-1 text-xs font-semibold text-muted">{d}</span>)}
        {days.map((day, i) => {
          if (!day) return <span key={`blank-${i}`} />
          const edge = day === from || day === to
          const inside = day >= from && day <= to
          const point = points.get(day)
          const grade = point && gradeByIndex(point.avgAnxietyIndex)
          return (
            <button
              key={day}
              type="button"
              disabled={day > today}
              aria-pressed={inside}
              aria-label={`${monthNumber}월 ${Number(day.slice(8))}일${point ? `, 외출 ${point.sessions}회, ${GRADES[grade!].label}` : ''}`}
              onClick={() => pick(day)}
              className={`flex h-12 flex-col items-center justify-center gap-1 font-semibold disabled:opacity-30 ${inside ? 'bg-violet/18' : 'rounded-xl enabled:hover:bg-white/70'} ${day === from ? 'rounded-l-xl' : ''} ${day === to ? 'rounded-r-xl' : ''} ${edge ? 'bg-violet-deep! text-white' : ''}`}
            >
              <span className="leading-none">{Number(day.slice(8))}</span>
              <span className={`size-2 rounded-full ${grade ? `${DOT[grade]} ${edge ? 'ring-1 ring-white' : ''}` : 'bg-transparent'}`} />
            </button>
          )
        })}
      </div>
      <p className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted">
        {LEGEND.map((g) => <span key={g} className="flex items-center gap-1.5"><span className={`size-2 rounded-full ${DOT[g]}`} />{GRADES[g].label}</span>)}
        <span>점은 리포트가 있는 날이에요</span>
      </p>
      <p role="status" className="text-center text-sm font-semibold">{start ? '끝일을 눌러 주세요' : '시작일과 끝일을 차례로 눌러 주세요'}</p>
    </div>
  )
}
