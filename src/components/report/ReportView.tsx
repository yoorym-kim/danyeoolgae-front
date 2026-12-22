import { Link } from 'react-router-dom'
import type { Report, Summary } from '../../types/report'
import { deltaText, timingTexts } from '../../utils/report'
import { sessionPath } from '../../utils/tracks'
import GradeBadge from './GradeBadge'
import MetricBars from './MetricBars'
import ScoreRing from './ScoreRing'
import ZoneStayBars from './ZoneStayBars'

interface Props {
  report: Report
  summary?: Summary
  summaryError?: string
}

export default function ReportView({ report, summary, summaryError }: Props) {
  const { grade, anxietyIndex, learning, charts, comparison, recommendations, disclaimer } = report
  const unknown = grade === 'UNKNOWN' || anxietyIndex === null
  const timing = summary && timingTexts(summary.metrics, summary.grade)

  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:grid-rows-[auto_auto_1fr_auto] lg:items-start">
      <section className="flex flex-wrap items-center gap-5 rounded-4xl bg-plum p-6 text-cream lg:col-start-1 lg:row-start-1">
        {!unknown && <ScoreRing value={anxietyIndex} />}
        <div className="min-w-32 flex-1 space-y-2">
          {unknown ? <p className="font-display text-3xl">판단 불가</p> : <p className="font-display text-xl">불안지수</p>}
          <div className="flex flex-wrap items-center gap-2">
            {!unknown && <GradeBadge grade={grade} />}
            {learning && <span className="rounded-full border border-dashed border-mint px-3 py-1 text-sm">학습 중 · 잠정</span>}
          </div>
          {!unknown && (
            <p className="text-sm text-mint">
              {learning ? '기록이 쌓이기 전에는 일반 기준값과 비교한 잠정 값이에요.' : '이 아이의 평소와 비교한 상대 지표예요.'}
            </p>
          )}
        </div>
      </section>

      <section className="card space-y-3 p-5 lg:col-start-1 lg:row-start-2">
        <h2 className="heading">시간 흐름</h2>
        {timing ? (
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-2xl bg-mint-soft p-4">
              <dt className="text-mauve">안정까지 걸린 시간</dt>
              <dd className="mt-1 text-base font-bold">{timing.calm}</dd>
            </div>
            <div className="rounded-2xl bg-mint-soft p-4">
              <dt className="text-mauve">불안 신호가 시작된 시점</dt>
              <dd className="mt-1 text-base font-bold">{timing.onset}</dd>
            </div>
          </dl>
        ) : summaryError ? (
          <p role="alert" className="text-sm text-danger">{summaryError}</p>
        ) : (
          <p className="text-sm text-mauve">불러오는 중…</p>
        )}
        <p className="text-xs text-mauve">영상 시작부터 잰 시간이에요.</p>
      </section>

      {/* 오른쪽 단. 읽는 순서는 좁은 화면과 같다. */}
      <div className="flex flex-col gap-4 lg:col-start-2 lg:row-span-3 lg:row-start-1">
        {!unknown && (
          <section className="card space-y-3 p-5">
            <h2 className="heading">행동 지표</h2>
            <p className="text-xs text-mauve">
              막대가 길수록 불안 쪽이에요.{charts.metrics.some((m) => m.baseline !== null) && ' 진한 세로선은 평소 값이에요.'}
            </p>
            <MetricBars metrics={charts.metrics} />
          </section>
        )}

        <section className="card space-y-3 p-5">
          <h2 className="heading">머문 곳</h2>
          {charts.zoneStay.length ? <ZoneStayBars zones={charts.zoneStay} /> : <p className="text-sm text-mauve">구역 기록이 없어요.</p>}
        </section>

        <section className="card space-y-2 p-5">
          <h2 className="heading">이전 기록과 비교</h2>
          {comparison.previousSessionId === null ? (
            <p className="text-sm text-mauve">비교할 이전 기록이 아직 없어요.</p>
          ) : (
            <>
              <p className="text-sm">{deltaText(comparison.anxietyIndexDelta)}</p>
              <ul className="list-inside list-disc text-sm">
                {comparison.changes.map((c) => (
                  <li key={c.zone}>{c.zone}: {c.note}</li>
                ))}
              </ul>
              <Link to={sessionPath(comparison.previousSessionId, report.petId)} className="link text-sm">
                이전 기록 보기
              </Link>
            </>
          )}
        </section>
      </div>

      <section className="card space-y-3 p-5 lg:col-start-1 lg:row-start-3">
        <h2 className="heading">다음 외출 제안</h2>
        {recommendations.map((r, i) => (
          <div key={i} className="rounded-2xl bg-mint-soft p-4 text-sm">
            <p>{r.text}</p>
            {r.plannedMinutes !== undefined && <p className="mt-1 font-semibold">제안 시간 {r.plannedMinutes}분</p>}
          </div>
        ))}
      </section>

      <p role="note" className="px-1 text-xs text-mauve lg:col-span-2 lg:row-start-4">{disclaimer}</p>
    </div>
  )
}
