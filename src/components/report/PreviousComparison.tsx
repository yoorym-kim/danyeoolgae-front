import { Link } from 'react-router-dom'
import type { Report, Summary } from '../../types/report'
import { dateTime, deltaText, duration, isHabit, timingTexts } from '../../utils/report'
import { sessionPath } from '../../utils/tracks'
import GradeBadge from './GradeBadge'

interface Row {
  label: string
  /** 막대 옆에 적는 뜻 */
  hint: string
  /** 막대가 꽉 차는 값 */
  max: number
  before: { value: number | null; text: string }
  now: { value: number | null; text: string }
}

function Bar({ name, value, max, text, className }: { name: string; value: number | null; max: number; text: string; className: string }) {
  return (
    <div className="grid grid-cols-[2rem_1fr_5.5rem] items-center gap-2 text-sm">
      <dt className="text-muted">{name}</dt>
      <span aria-hidden="true" className="h-3.5 overflow-hidden rounded-full bg-violet/10">
        {value !== null && <span className={`block h-full min-w-1.5 rounded-full ${className}`} style={{ width: `${Math.min((value / max) * 100, 100)}%` }} />}
      </span>
      <dd className="text-right font-semibold whitespace-nowrap">{text}</dd>
    </div>
  )
}

/** 이전 기록이 언제였고 어땠는지 이번 값과 나란히 막대로 보여 준다. */
export default function PreviousComparison({ report, summary }: { report: Report; summary?: Summary }) {
  const { previous, anxietyIndexDelta, changes } = report.comparison
  if (!previous) return <p className="text-sm text-muted">비교할 이전 기록이 아직 없어요.</p>

  const before = timingTexts(previous, previous.grade, true)
  const now = summary && timingTexts(summary.metrics, summary.grade, true)
  const longest = Math.max(previous.durationSec, report.charts.durationSec, 1)
  const time = (label: string, hint: string, key: 'calm' | 'onset', field: 'calmAfterSec' | 'anxietyOnsetSec'): Row => ({
    label,
    hint,
    max: longest,
    before: { value: previous[field], text: before[key] },
    now: { value: summary?.metrics[field] ?? null, text: now?.[key] ?? '…' },
  })
  const rows: Row[] = [
    {
      label: '불안지수',
      hint: '낮을수록 편안해요',
      max: 100,
      before: { value: previous.anxietyIndex, text: `${previous.anxietyIndex}점` },
      now: { value: report.anxietyIndex, text: report.anxietyIndex === null ? '판단 불가' : `${report.anxietyIndex}점` },
    },
    { label: '외출 시간', hint: '', max: longest, before: { value: previous.durationSec, text: duration(previous.durationSec) }, now: { value: report.charts.durationSec, text: duration(report.charts.durationSec) } },
    time('안정까지', '짧을수록 편안해요', 'calm', 'calmAfterSec'),
    ...(isHabit(report.charts.metrics) ? [] : [time('불안 신호 시작', '늦을수록 편안해요', 'onset', 'anxietyOnsetSec')]),
  ]
  const tone = !anxietyIndexDelta ? 'bg-lilac' : anxietyIndexDelta < 0 ? 'bg-calm text-calm-ink' : 'bg-anxious text-anxious-ink'

  return (
    <>
      <p className={`rounded-2xl px-4 py-3 font-bold ${tone}`}>{deltaText(anxietyIndexDelta)}</p>
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">이전 기록</span> <b>{dateTime(previous.startedAt)}</b> <GradeBadge grade={previous.grade} />
      </p>
      <div className="space-y-5">
        {rows.map((r) => (
          <div key={r.label} className="space-y-1.5">
            <p className="flex items-baseline justify-between gap-2 text-sm font-bold">{r.label}<span className="text-xs font-medium text-muted">{r.hint}</span></p>
            <dl className="space-y-1.5">
              <Bar name="이전" max={r.max} {...r.before} className="bg-[#c4bace]" />
              <Bar name="이번" max={r.max} {...r.now} className="bg-violet" />
            </dl>
          </div>
        ))}
      </div>
      {!!changes.length && (
        <ul className="flex flex-wrap gap-2">
          {changes.map((c) => (
            <li key={c.zone} className="tag bg-lilac">{c.zone} {c.note}</li>
          ))}
        </ul>
      )}
      <Link to={sessionPath(previous.sessionId, report.petId)} className="link inline-block text-sm">이전 기록 보기</Link>
    </>
  )
}
