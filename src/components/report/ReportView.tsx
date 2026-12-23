import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants'
import type { Report, Summary } from '../../types/report'
import { timingTexts, visibleText } from '../../utils/report'
import EvidenceMoments from './EvidenceMoments'
import GradeBadge from './GradeBadge'
import MetricBars from './MetricBars'
import Narrative from './Narrative'
import NextOuting from './NextOuting'
import PreviousComparison from './PreviousComparison'
import ScoreRing from './ScoreRing'
import ZoneStayBars from './ZoneStayBars'
import Loading from '../common/Loading'

interface Props {
  report: Report
  /** 여러 마리 기록에서 보고 있는 아이 */
  petId?: number
  summary?: Summary
  summaryError?: string
}

export default function ReportView({ report, petId, summary, summaryError }: Props) {
  const { grade, anxietyIndex, learning, charts, recommendations, disclaimer } = report
  const unknown = grade === 'UNKNOWN' || anxietyIndex === null
  const visible = visibleText(charts)
  const timing = summary && timingTexts(summary.metrics, summary.grade)

  return (
    <div className="flex flex-col gap-7 lg:grid lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
      <section className="flex flex-wrap items-center gap-5 on-lavender pixel-box [--px:3px] p-6 lg:col-start-1 lg:row-start-1">
        {!unknown && <ScoreRing value={anxietyIndex} />}
        <div className="min-w-32 flex-1 space-y-2">
          {unknown ? <p className="font-display text-3xl">판단 불가</p> : <p className="heading">불안지수</p>}
          <div className="flex flex-wrap items-center gap-2">
            {!unknown && <GradeBadge grade={grade} />}
            {learning && <span className="border-2 border-dashed border-muted px-3 py-1 text-sm">학습 중 · 잠정</span>}
          </div>
          {!unknown && (
            <p className="text-sm text-muted">
              {learning ? '기록이 쌓이기 전에는 일반 기준값과 비교한 잠정 값이에요.' : '이 아이의 평소와 비교한 상대 지표예요.'}
            </p>
          )}
        </div>
      </section>

      <section className="card space-y-3 p-5 lg:col-start-1 lg:row-start-2">
        <h2 className="heading">시간 흐름</h2>
        {timing ? (
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="pixel-clip bg-lavender-soft p-4">
              <dt className="text-muted">안정까지 걸린 시간</dt>
              <dd className="mt-1 text-base font-bold">{timing.calm}</dd>
            </div>
            <div className="pixel-clip bg-lavender-soft p-4">
              <dt className="text-muted">불안 신호가 시작된 시점</dt>
              <dd className="mt-1 text-base font-bold">{timing.onset}</dd>
            </div>
          </dl>
        ) : summaryError ? (
          <p role="alert" className="text-sm text-danger">{summaryError}</p>
        ) : (
          <Loading />
        )}
        <p className="text-xs text-muted">영상 시작부터 잰 시간이에요.</p>
        {visible && (
          <div className="space-y-1 border-t-2 border-dashed border-line pt-3 text-sm">
            <p><span className="text-muted">아이가 화면에 보인 시간</span> <b>{visible.text}</b></p>
            {visible.low && <p className="text-danger">절반 넘게 화면에 보이지 않아 결과가 실제와 다를 수 있어요. 아이가 자주 머무는 곳이 가려지지 않게 카메라를 옮겨 보세요.</p>}
          </div>
        )}
      </section>

      {!unknown && (
        <section className="card space-y-4 p-5 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div>
            <h2 className="heading">행동 지표</h2>
            <p className="text-xs text-muted">
              막대가 길수록 불안 쪽이에요. {charts.metrics.some((m) => m.baseline !== null) ? '평소는 이 아이의 지난 기록 평균이에요.' : '기록이 쌓이면 평소 값과 나란히 보여 드려요.'}
            </p>
          </div>
          <MetricBars metrics={charts.metrics} />
        </section>
      )}

      <Narrative key={report.petId} sessionId={report.sessionId} petId={petId} />

      <div className="lg:col-span-2"><EvidenceMoments sessionId={report.sessionId} petId={petId} /></div>

      <section className="card space-y-3 p-5">
        <h2 className="heading">머문 곳</h2>
        {charts.zoneStay.length ? (
          <ZoneStayBars zones={charts.zoneStay} otherSec={charts.otherSec} />
        ) : (
          <p className="text-sm text-muted">
            구역 기록이 없어요. <Link to={ROUTES.zones} className="link">구역을 지정</Link>하면 다음 외출부터 어디에 머물렀는지 보여 드려요.
          </p>
        )}
      </section>

      <section className="card space-y-3 p-5">
        <h2 className="heading">이전 기록과 비교</h2>
        <PreviousComparison report={report} summary={summary} />
      </section>

      <div className="lg:col-span-2"><NextOuting items={recommendations} /></div>

      <p role="note" className="px-1 text-xs text-muted lg:col-span-2">{disclaimer}</p>
    </div>
  )
}
