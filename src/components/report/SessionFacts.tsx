import { useReport, useSummary } from '../../hooks/useSession'
import { duration, isHabit, percent, timingTexts } from '../../utils/report'
import Loading from '../common/Loading'

interface Props {
  sessionId: number
  petId: number
  /** 이 외출을 여러 아이가 함께 찍었는지 */
  several: boolean
  /** 보여 줄 개수 */
  limit: number
}

/** 홈의 최근 외출 기록에 덧붙이는 숫자 몇 개. 리포트와 같은 값이다. */
export default function SessionFacts({ sessionId, petId, several, limit }: Props) {
  const asked = several ? petId : undefined
  const report = useReport(sessionId, true, asked)
  const summary = useSummary(sessionId, true, asked)
  if (report.error || summary.error) return null
  if (!report.data || !summary.data) return <Loading />

  const { anxietyIndex, grade, charts } = report.data
  const habit = isHabit(charts.metrics)
  const { calm, onset } = timingTexts(summary.data.metrics, grade, true)
  const place = [...charts.zoneStay].sort((a, b) => b.seconds - a.seconds)[0]
  const rows: [string, string][] = [['불안지수', anxietyIndex === null ? '판단 불가' : `${anxietyIndex}점`], ['안정까지', calm]]
  if (!habit) rows.push(['첫 불안 신호', onset])
  if (place?.seconds) rows.push(['오래 머문 구역', place.zone])
  if (charts.visibleSec !== null) rows.push(['화면에 보인 시간', duration(charts.visibleSec)])
  if (!habit) rows.push(['문 앞에 머문 비율', percent(summary.data.metrics.doorZoneRatio)])
  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(6.5rem,1fr))] gap-2">
      {rows.slice(0, limit).map(([label, value]) => (
        <div key={label} className="inset px-2.5 py-2.5">
          <dt className="text-xs text-muted">{label}</dt>
          <dd className="mt-0.5 text-sm font-bold">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
