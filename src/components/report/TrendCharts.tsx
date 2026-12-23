import type { ProgressPoint } from '../../types/report'
import { niceMinutes, shortDate } from '../../utils/progress'
import { duration, percent } from '../../utils/report'
import ColumnChart from './ColumnChart'
import LineChart from './LineChart'

interface Props {
  rows: { key: string; point: ProgressPoint | null }[]
  /** 표의 날짜 칸이 뜻하는 것 */
  period: string
}

/** 추세 그래프 세 개와 같은 값을 담은 표. */
export default function TrendCharts({ rows, period }: Props) {
  const points = (pick: (p: ProgressPoint) => number | null) =>
    rows.map((r) => ({ label: shortDate(r.key), value: r.point ? pick(r.point) : null }))
  const maxOnset = niceMinutes(Math.max(...rows.map((r) => r.point?.avgAnxietyOnsetSec ?? 0)))

  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:gap-6">
      {rows.filter((r) => r.point).length === 1 && (
        <p role="status" className="text-sm text-muted lg:col-span-2">기록이 있는 구간이 하나뿐이라 변화는 아직 알 수 없어요.</p>
      )}
      <div className="lg:col-span-2">
        <LineChart color="anxiety" title="평균 불안지수" hint="0~100. 이 아이의 평소와 비교한 상대 지표예요." ticks={[100, 75, 50, 25, 0]} format={String} points={points((p) => p.avgAnxietyIndex)} />
      </div>
      <ColumnChart title="안정 비율" hint="안정 등급이었던 기록의 비율. 높을수록 좋아요." points={points((p) => p.stableRatio)} />
      <LineChart color="onset" title="불안 신호가 시작된 시점" hint="영상 시작부터 걸린 평균 시간. 늦을수록 좋아요." ticks={[maxOnset, maxOnset / 2, 0]} format={duration} points={points((p) => p.avgAnxietyOnsetSec)} />

      <div className="card p-5 lg:col-span-2">
        <table className="w-full text-left text-sm">
          <caption className="heading mb-2 text-left">표로 보기 ({period} 기준)</caption>
          <thead>
            <tr className="border-b border-line">
              {['날짜', '기록', '불안지수', '안정 비율', '신호 시점'].map((h) => (
                <th key={h} scope="col" className="py-2 pr-2 font-medium text-muted">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ key, point }) =>
              point ? (
                <tr key={key} className="border-b border-line">
                  <th scope="row" className="py-2.5 pr-2 font-medium whitespace-nowrap">{shortDate(key)}</th>
                  <td>{point.sessions}회</td>
                  <td>{point.avgAnxietyIndex}</td>
                  <td>{percent(point.stableRatio)}</td>
                  <td>{point.avgAnxietyOnsetSec === null ? '없음' : duration(point.avgAnxietyOnsetSec)}</td>
                </tr>
              ) : null,
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
