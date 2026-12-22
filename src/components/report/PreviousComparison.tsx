import { Link } from 'react-router-dom'
import type { Report, Summary } from '../../types/report'
import { dateTime, deltaText, duration, timingTexts } from '../../utils/report'
import { sessionPath } from '../../utils/tracks'
import GradeBadge from './GradeBadge'

/** 이전 기록이 언제였고 어땠는지 이번 값과 나란히 보여 준다. */
export default function PreviousComparison({ report, summary }: { report: Report; summary?: Summary }) {
  const { previous, anxietyIndexDelta, changes } = report.comparison
  if (!previous) return <p className="text-sm text-muted">비교할 이전 기록이 아직 없어요.</p>

  const before = timingTexts(previous, previous.grade, true)
  const now = summary && timingTexts(summary.metrics, summary.grade, true)
  const rows = [
    { label: '불안지수', before: `${previous.anxietyIndex}점`, now: report.anxietyIndex === null ? '판단 불가' : `${report.anxietyIndex}점` },
    { label: '안정까지', before: before.calm, now: now?.calm ?? '…' },
    { label: '불안 신호 시작', before: before.onset, now: now?.onset ?? '…' },
  ]

  return (
    <>
      <div className="space-y-2 pixel-clip bg-lavender-soft p-4">
        <p className="text-xs text-muted">이전 기록</p>
        <p className="flex flex-wrap items-center justify-between gap-2 font-bold">
          {dateTime(previous.startedAt)}
          <GradeBadge grade={previous.grade} />
        </p>
        <p className="text-sm">{duration(previous.durationSec)} 동안 외출했고 불안지수는 {previous.anxietyIndex}점이었어요.</p>
      </div>
      <p className="font-semibold">{deltaText(anxietyIndexDelta)}</p>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b-2 border-dashed border-line text-left text-muted">
            <td />
            <th scope="col" className="py-2 font-medium">이전</th>
            <th scope="col" className="py-2 font-medium">이번</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-b-2 border-dashed border-line last:border-0">
              <th scope="row" className="py-2.5 pr-2 text-left font-medium text-muted">{r.label}</th>
              <td className="pr-2">{r.before}</td>
              <td className="font-bold">{r.now}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!!changes.length && (
        <ul className="list-inside list-disc text-sm">
          {changes.map((c) => (
            <li key={c.zone}>{c.zone}: {c.note}</li>
          ))}
        </ul>
      )}
      <Link to={sessionPath(previous.sessionId, report.petId)} className="link inline-block text-sm">이전 기록 보기</Link>
    </>
  )
}
