import type { SharedView } from '../../types/share'
import { dateTime, deltaText, duration, isHabit, timingTexts } from '../../utils/report'
import CatNotice from '../pets/CatNotice'
import Section from '../common/Section'
import GradeBadge from '../report/GradeBadge'
import LearningNotice from '../report/LearningNotice'
import MetricRadar from '../report/MetricRadar'
import NextOuting from '../report/NextOuting'
import ScoreGauge from '../report/ScoreGauge'
import ZoneStayDonut from '../report/ZoneStayDonut'

/** 링크로 여는 외출 하나의 리포트. 영상과 캡처는 없다. */
export default function SharedOuting({ outing, cat }: { outing: NonNullable<SharedView['outing']>; cat: boolean }) {
  const { grade, anxietyIndex, learning, charts, anxietyIndexDelta, recommendations } = outing
  const timing = timingTexts(outing, grade)
  const habit = isHabit(charts.metrics)
  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:gap-6 print:grid print:grid-cols-2 print:gap-3">
      {cat && <div className="lg:col-span-2 print:col-span-2"><CatNotice /></div>}
      {learning && <div className="lg:col-span-2 print:col-span-2"><LearningNotice habit={habit} /></div>}
      <Section title="불안지수" className="items-center text-center">
        {anxietyIndex === null ? <p className="font-display text-3xl">{learning && habit ? '점수 준비 중' : '판단 불가'}</p> : <ScoreGauge value={anxietyIndex}><GradeBadge grade={grade} /></ScoreGauge>}
        {anxietyIndex !== null && anxietyIndexDelta !== null && <p className="tag bg-lilac">{deltaText(anxietyIndexDelta)}</p>}
        <p className="text-sm text-muted">0~100. {learning && !habit ? '일반 기준값과' : '이 아이의 평소와'} 비교한 상대 지표예요.</p>
      </Section>
      <Section title="외출 정보">
        <dl className="divide-y divide-line text-sm">
          {[
            ['시작', dateTime(outing.startedAt)],
            ['외출 시간', duration(charts.durationSec)],
            ['안정까지 걸린 시간', timing.calm],
            ...(habit ? [] : [['불안 신호가 시작된 시점', timing.onset]]),
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-3">
              <dt className="shrink-0 text-muted">{label}</dt>
              <dd className="text-right font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </Section>
      {(anxietyIndex !== null || habit) && <Section title="행동 지표" hint={habit ? '0~100' : '0~100, 클수록 불안'}><MetricRadar metrics={charts.metrics} /></Section>}
      {!!charts.zoneStay.length && (
        <Section title="머문 곳">
          <ZoneStayDonut zones={charts.zoneStay} otherSec={charts.otherSec} indexOf={(zone) => charts.zoneStay.findIndex((z) => z.zone === zone)} />
        </Section>
      )}
      <div className="lg:col-span-2 print:col-span-2"><NextOuting items={recommendations} storageKey={`shared-${outing.startedAt}`} cat={cat} /></div>
    </div>
  )
}
