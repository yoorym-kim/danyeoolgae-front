import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants'
import type { Report, Summary } from '../../types/report'
import { deltaText, duration, isHabit, timingTexts, visibleText } from '../../utils/report'
import LearningNotice from './LearningNotice'
import EvidenceMoments from './EvidenceMoments'
import FixAnalysis from './FixAnalysis'
import GradeBadge from './GradeBadge'
import MetricRadar from './MetricRadar'
import NextOuting from './NextOuting'
import PreviousComparison from './PreviousComparison'
import ReportChat from './ReportChat'
import Reanalyze from './Reanalyze'
import ScoreGauge from './ScoreGauge'
import Timeline from './Timeline'
import UnseenPlaces from './UnseenPlaces'
import ZoneMap from './ZoneMap'
import ZoneStayDonut from './ZoneStayDonut'
import Loading from '../common/Loading'
import Section from '../common/Section'
import CatNotice from '../pets/CatNotice'
import PetCharacter from '../pets/PetCharacter'
import { useAllPets } from '../../hooks/usePets'
import { petOf } from '../../utils/pet'
import { useEvidence } from '../../hooks/useSession'

interface Props {
  report: Report
  /** 여러 마리 기록에서 보고 있는 아이 */
  petId?: number
  summary?: Summary
  summaryError?: string
}

export default function ReportView({ report, petId, summary, summaryError }: Props) {
  const { grade, anxietyIndex, learning, charts, recommendations, disclaimer, comparison } = report
  const unknown = grade === 'UNKNOWN' || anxietyIndex === null
  const pet = petOf(useAllPets().data, report.petId)
  const cat = pet?.species === 'CAT'
  const habit = isHabit(charts.metrics)
  const visible = visibleText(charts)
  const evidence = useEvidence(report.sessionId, true, petId).data
  const indexOf = (zone: string) => evidence?.zones.findIndex((z) => z.name === zone) ?? -1
  const timing = summary && timingTexts(summary.metrics, summary.grade)

  return (
    <div className="flex flex-col gap-4 pb-16 print:pb-0 lg:grid lg:grid-cols-2 lg:gap-6 print:grid print:grid-cols-2 print:gap-3">
      {cat && <div className="lg:col-span-2 print:col-span-2"><CatNotice /></div>}
      {learning && <div className="lg:col-span-2 print:col-span-2"><LearningNotice habit={habit} /></div>}
      <section className="card flex flex-col items-center gap-4 px-4 pt-4 pb-6 text-center lg:col-span-2 print:col-span-2 lg:flex-row lg:gap-10 lg:px-10 lg:py-6 lg:text-left print:flex-row print:gap-8 print:text-left">
        <div className="flex items-end justify-center">
          {unknown ? pet && <PetCharacter pet={pet} className="w-24" /> : (
            <>
              <ScoreGauge value={anxietyIndex}><GradeBadge grade={grade} /></ScoreGauge>
              {pet && <PetCharacter pet={pet} worried={grade === 'ANXIOUS'} className={`-ml-3 ${grade === 'ANXIOUS' ? 'w-22' : 'w-16'}`} />}
            </>
          )}
        </div>
        <div className="space-y-3">
          {unknown && <p className="font-display text-3xl">{learning && habit ? '점수 준비 중' : '판단 불가'}</p>}
          <p className="flex flex-wrap justify-center gap-2 lg:justify-start print:justify-start">
            <span className="tag bg-lilac">{duration(charts.durationSec)} 외출</span>
            {learning && <span className="tag bg-mild text-mild-ink">학습 중{!habit && ' · 잠정'}</span>}
            {!unknown && comparison.anxietyIndexDelta !== null && <span className="tag bg-lilac">{deltaText(comparison.anxietyIndexDelta)}</span>}
          </p>
          {!unknown && (
            <p className="text-sm text-muted">
              {learning ? '일반 기준값과 비교한 잠정 값이에요.' : '이 아이의 평소와 비교한 상대 지표예요.'}
            </p>
          )}
        </div>
      </section>

      <ReportChat key={report.petId} sessionId={report.sessionId} petId={petId} />

      <Section title="시간 흐름" hint={duration(charts.durationSec)} className={unknown && !habit ? 'lg:col-span-2 print:col-span-2' : ''}>
        {!!evidence?.timeline.length && <Timeline spans={evidence.timeline} unseen={evidence.unseen} durationSec={charts.durationSec} timings={summary?.metrics} habit={habit} />}
        {timing ? (
          <dl className={`grid gap-3 text-sm ${habit ? '' : 'grid-cols-2'}`}>
            <div className="inset p-4">
              <dt className="text-muted">안정까지 걸린 시간</dt>
              <dd className="mt-1 text-base font-bold">{timing.calm}</dd>
            </div>
            {!habit && (
              <div className="inset p-4">
                <dt className="text-muted">불안 신호가 시작된 시점</dt>
                <dd className="mt-1 text-base font-bold">{timing.onset}</dd>
              </div>
            )}
          </dl>
        ) : summaryError ? (
          <p role="alert" className="text-sm text-danger">{summaryError}</p>
        ) : (
          <Loading />
        )}
        <p className="text-xs text-muted">영상 시작부터 잰 시간이에요.</p>
        {visible && (
          <div className="space-y-1 border-t border-line pt-3 text-sm">
            <p><span className="text-muted">아이가 화면에 보인 시간</span> <b>{visible.text}</b></p>
            {visible.low && <p className="text-danger">절반 넘게 화면에 보이지 않아 결과가 실제와 다를 수 있어요. 아이가 자주 머무는 곳이 가려지지 않게 카메라를 옮겨 보세요.</p>}
          </div>
        )}
        {evidence && <FixAnalysis key={report.petId} sessionId={report.sessionId} petId={petId} spans={evidence.timeline} />}
      </Section>

      {(!unknown || habit) && (
        <Section title="행동 지표" hint={habit ? '0~100' : '0~100, 클수록 불안'}>
          <p className="text-xs text-muted">
            {charts.metrics.some((m) => m.baseline !== null) ? '아래 목록의 점수는 이번 외출의 값이고, 평소는 이 아이의 지난 기록 평균이에요.' : '아래 목록의 점수는 이번 외출의 값이에요. 기록이 3회 쌓이면 다음 외출부터 평소 값과의 차이도 보여 드려요.'}
          </p>
          <MetricRadar metrics={charts.metrics} />
        </Section>
      )}

      <div className="lg:col-span-2 print:col-span-2 print:hidden"><EvidenceMoments sessionId={report.sessionId} petId={petId} /></div>

      <Section title="머문 곳">
        {evidence && <ZoneMap evidence={evidence} stay={charts.zoneStay} />}
        {charts.zoneStay.length ? (
          <ZoneStayDonut zones={charts.zoneStay} otherSec={charts.otherSec} indexOf={indexOf} />
        ) : evidence?.zones.length ? (
          <p className="text-sm text-muted">지정한 구역에 머문 시간이 없었어요.</p>
        ) : (
          <p className="text-sm text-muted">
            구역 기록이 없어요. <Link to={ROUTES.upload} className="link">영상을 올릴 때</Link> 구역을 그리면 어디에 머물렀는지 화면과 함께 보여 드려요.
          </p>
        )}
        {!!evidence?.unseen.length && <UnseenPlaces spans={evidence.unseen} />}
      </Section>

      <Section title="이전 기록과 비교">
        <PreviousComparison report={report} summary={summary} />
      </Section>

      <div className="lg:col-span-2 print:col-span-2"><NextOuting items={recommendations} storageKey={`session-${report.sessionId}-${report.petId}`} cat={cat} /></div>

      {evidence && !evidence.videoDeleted && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-1 lg:col-span-2 print:col-span-2 print:hidden">
          <p className="text-sm text-muted">분석이 새로워졌다면 같은 영상으로 결과를 다시 받을 수 있어요.</p>
          <Reanalyze
            sessionId={report.sessionId}
            confirm={`지금 리포트를 새 분석 결과로 바꿔요.${petId === undefined ? '' : ' 어느 아이인지도 다시 지정해야 해요.'} 다시 분석할까요?`}
            className="btn-small"
          />
        </div>
      )}

      <p role="note" className="px-1 text-xs text-muted lg:col-span-2 print:col-span-2">{disclaimer}</p>
    </div>
  )
}
