import type { ProgressPoint } from '../../types/report'
import { shortDate } from '../../utils/progress'
import { duration, percent } from '../../utils/report'
import ColumnChart from './ColumnChart'

interface Props {
  rows: { key: string; point: ProgressPoint | null }[]
  /** 표의 날짜 칸이 뜻하는 것 */
  period: string
}

/** 추이 그래프 세 개와 같은 값을 담은 표. */
export default function TrendCharts({ rows, period }: Props) {
  const columns = (pick: (p: ProgressPoint) => number | null) =>
    rows.map((r) => ({ label: shortDate(r.key), value: r.point ? pick(r.point) : null }))
  const maxOnset = Math.max(...rows.map((r) => r.point?.avgAnxietyOnsetSec ?? 0), 1)

  return (
    <div className="flex flex-col gap-6 lg:grid lg:grid-cols-3">
      {rows.filter((r) => r.point).length === 1 && (
        <p role="status" className="text-sm text-gray-600 lg:col-span-3">기록이 있는 구간이 하나뿐이라 변화는 아직 알 수 없어요.</p>
      )}
      <ColumnChart title="평균 불안지수" hint="0~100. 이 아이의 평소와 비교한 상대 지표예요." max={100} format={String} columns={columns((p) => p.avgAnxietyIndex)} />
      <ColumnChart title="안정 비율" hint="안정 등급이었던 기록의 비율" max={1} format={percent} columns={columns((p) => p.stableRatio)} />
      <ColumnChart title="불안 신호가 시작된 평균 시점" hint="영상 시작부터 걸린 시간. 신호가 없던 구간은 비어 있어요." max={maxOnset} format={duration} columns={columns((p) => p.avgAnxietyOnsetSec)} />

      <table className="w-full text-left text-xs lg:col-span-3">
        <caption className="mb-1 text-left text-sm font-semibold">표로 보기 ({period} 기준)</caption>
        <thead>
          <tr className="border-b border-gray-300">
            {['날짜', '기록', '불안지수', '안정 비율', '신호 시점'].map((h) => (
              <th key={h} scope="col" className="py-1 font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ key, point }) =>
            point ? (
              <tr key={key} className="border-b border-gray-100">
                <th scope="row" className="py-1 font-normal">{shortDate(key)}</th>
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
  )
}
