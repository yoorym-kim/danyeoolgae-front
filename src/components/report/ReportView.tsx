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
import Timeline from './Timeline'
import ZoneMap from './ZoneMap'
import ZoneStayBars from './ZoneStayBars'
import Loading from '../common/Loading'
import Section from '../common/Section'
import { useEvidence } from '../../hooks/useSession'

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
  const evidence = useEvidence(report.sessionId, true, petId).data
  const numberOf = (zone: string) => {
    const i = evidence?.zones.findIndex((z) => z.name === zone) ?? -1
    return i < 0 ? undefined : i + 1
  }
  const timing = summary && timingTexts(summary.metrics, summary.grade)

  return (
    <div className="flex flex-col gap-11 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-8 lg:gap-y-12">
      <section className="flex flex-wrap items-center gap-5 on-lavender pixel-box [--px:3px] p-6 lg:col-span-2">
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

      <Section title="시간 흐름" icon="clock" className={unknown ? 'lg:col-span-2' : ''}>
        {!!evidence?.timeline.length && <Timeline spans={evidence.timeline} durationSec={charts.durationSec} timings={summary?.metrics} />}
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
      </Section>

      {!unknown && (
        <Section title="행동 지표" icon="trend">
          <p className="text-xs text-muted">
            오른쪽일수록 불안 쪽이에요. {charts.metrics.some((m) => m.baseline !== null) ? '평소는 이 아이의 지난 기록 평균이에요.' : '기록이 쌓이면 평소 값과 나란히 보여 드려요.'}
          </p>
          <MetricBars metrics={charts.metrics} />
        </Section>
      )}

      <Narrative key={report.petId} sessionId={report.sessionId} petId={petId} />

      <div className="lg:col-span-2"><EvidenceMoments sessionId={report.sessionId} petId={petId} /></div>

      <Section title="머문 곳" icon="zone">
        {evidence && <ZoneMap evidence={evidence} stay={charts.zoneStay} />}
        {charts.zoneStay.length ? (
          <ZoneStayBars zones={charts.zoneStay} otherSec={charts.otherSec} numberOf={numberOf} />
        ) : evidence?.zones.length ? (
          <p className="text-sm text-muted">지정한 구역에 머문 시간이 없었어요.</p>
        ) : (
          <p className="text-sm text-muted">
            구역 기록이 없어요. <Link to={ROUTES.upload} className="link">영상을 올릴 때</Link> 구역을 그리면 어디에 머물렀는지 화면과 함께 보여 드려요.
          </p>
        )}
      </Section>

      <Section title="이전 기록과 비교" icon="record">
        <PreviousComparison report={report} summary={summary} />
      </Section>

      <div className="lg:col-span-2"><NextOuting items={recommendations} /></div>

      <p role="note" className="px-1 text-xs text-muted lg:col-span-2">{disclaimer}</p>
    </div>
  )
}
