import { generatePath, Link } from 'react-router-dom'
import { ROUTES } from '../../constants'
import type { Report, Summary } from '../../types/report'
import { deltaText, timingTexts } from '../../utils/report'
import GradeBadge from './GradeBadge'
import MetricBars from './MetricBars'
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
    <div className="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:grid-rows-[auto_auto_1fr_auto] lg:items-start">
      <section className="space-y-2 rounded-lg border border-gray-200 p-4 lg:col-start-1 lg:row-start-1">
        <div className="flex flex-wrap items-center gap-2">
          {!unknown && <GradeBadge grade={grade} />}
          {learning && <span className="rounded-full border border-dashed border-gray-500 px-2 py-0.5 text-sm">학습 중 · 잠정</span>}
        </div>
        {unknown ? (
          <p className="text-2xl font-bold">판단 불가</p>
        ) : (
          <p>
            <span className="text-sm text-gray-600">불안지수 </span>
            <span className="text-4xl font-bold">{anxietyIndex}</span>
            <span className="text-gray-500"> / 100</span>
          </p>
        )}
        {!unknown && (
          <p className="text-xs text-gray-500">
            {learning ? '기록이 쌓이기 전에는 일반 기준값과 비교한 잠정 값이에요.' : '이 아이의 평소와 비교한 상대 지표예요.'}
          </p>
        )}
      </section>

      <section className="space-y-2 lg:col-start-1 lg:row-start-2">
        <h2 className="font-semibold">시간 흐름</h2>
        {timing ? (
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="text-gray-600">안정까지 걸린 시간</dt>
              <dd className="font-semibold">{timing.calm}</dd>
            </div>
            <div>
              <dt className="text-gray-600">불안 신호가 시작된 시점</dt>
              <dd className="font-semibold">{timing.onset}</dd>
            </div>
          </dl>
        ) : summaryError ? (
          <p role="alert" className="text-sm text-red-600">{summaryError}</p>
        ) : (
          <p className="text-sm text-gray-500">불러오는 중…</p>
        )}
        <p className="text-xs text-gray-500">영상 시작부터 잰 시간이에요.</p>
      </section>

      {/* 오른쪽 단. 읽는 순서는 좁은 화면과 같다. */}
      <div className="flex flex-col gap-6 lg:col-start-2 lg:row-span-3 lg:row-start-1">
        {!unknown && (
          <section className="space-y-2">
            <h2 className="font-semibold">행동 지표</h2>
            <p className="text-xs text-gray-500">
              막대가 길수록 불안 쪽이에요.{charts.metrics.some((m) => m.baseline !== null) && ' 검은 세로선은 평소 값이에요.'}
            </p>
            <MetricBars metrics={charts.metrics} />
          </section>
        )}

        <section className="space-y-2">
          <h2 className="font-semibold">머문 곳</h2>
          {charts.zoneStay.length ? <ZoneStayBars zones={charts.zoneStay} /> : <p className="text-sm text-gray-600">구역 기록이 없어요.</p>}
        </section>

        <section className="space-y-1">
          <h2 className="font-semibold">이전 기록과 비교</h2>
          {comparison.previousSessionId === null ? (
            <p className="text-sm text-gray-600">비교할 이전 기록이 아직 없어요.</p>
          ) : (
            <>
              <p className="text-sm">{deltaText(comparison.anxietyIndexDelta)}</p>
              <ul className="list-inside list-disc text-sm">
                {comparison.changes.map((c) => (
                  <li key={c.zone}>{c.zone}: {c.note}</li>
                ))}
              </ul>
              <Link to={generatePath(ROUTES.session, { sessionId: String(comparison.previousSessionId) })} className="text-sm text-amber-700 underline">
                이전 기록 보기
              </Link>
            </>
          )}
        </section>
      </div>

      <section className="space-y-2 lg:col-start-1 lg:row-start-3">
        <h2 className="font-semibold">다음 외출 제안</h2>
        {recommendations.map((r, i) => (
          <div key={i} className="rounded-lg bg-amber-50 p-3 text-sm">
            <p>{r.text}</p>
            {r.plannedMinutes !== undefined && <p className="mt-1 font-semibold">제안 시간 {r.plannedMinutes}분</p>}
          </div>
        ))}
      </section>

      <p role="note" className="border-t border-gray-200 pt-3 text-xs text-gray-600 lg:col-span-2 lg:row-start-4">{disclaimer}</p>
    </div>
  )
}
