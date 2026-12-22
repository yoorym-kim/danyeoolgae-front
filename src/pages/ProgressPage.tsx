import { useState } from 'react'
import { Link } from 'react-router-dom'
import ColumnChart from '../components/report/ColumnChart'
import { ROUTES } from '../constants'
import { usePets, useProgress } from '../hooks/usePets'
import type { ProgressPoint, ProgressUnit } from '../types/report'
import { toKst } from '../utils/kst'
import { buckets, fill, shortDate, WINDOW } from '../utils/progress'
import { duration, percent } from '../utils/report'

const units: { value: ProgressUnit; label: string }[] = [
  { value: 'WEEK', label: '주 단위' },
  { value: 'DAY', label: '일 단위' },
]

function Charts({ petId, unit }: { petId: number; unit: ProgressUnit }) {
  const [now] = useState(() => Date.now())
  const keys = buckets(unit, now)
  const { data, error } = useProgress(petId, keys[0], toKst(now).slice(0, 10), unit)

  if (error) return <p role="alert" className="text-sm text-red-600">{error.message}</p>
  if (!data) return <p className="text-gray-500">불러오는 중…</p>
  if (!data.points.length) {
    return <p className="text-gray-600">이 기간에는 점수가 있는 기록이 없어요.</p>
  }

  const rows = fill(keys, data.points)
  const columns = (pick: (p: ProgressPoint) => number | null) =>
    rows.map((r) => ({ label: shortDate(r.key), value: r.point ? pick(r.point) : null }))
  const maxOnset = Math.max(...data.points.map((p) => p.avgAnxietyOnsetSec ?? 0), 1)
  const period = unit === 'WEEK' ? '그 주의 월요일' : '날짜'

  return (
    <div className="space-y-6">
      {data.points.length === 1 && (
        <p role="status" className="text-sm text-gray-600">기록이 있는 구간이 하나뿐이라 변화는 아직 알 수 없어요.</p>
      )}
      <ColumnChart title="평균 불안지수" hint="0~100. 이 아이의 평소와 비교한 상대 지표예요." max={100} format={String} columns={columns((p) => p.avgAnxietyIndex)} />
      <ColumnChart title="안정 비율" hint="안정 등급이었던 기록의 비율" max={1} format={percent} columns={columns((p) => p.stableRatio)} />
      <ColumnChart title="불안 신호가 시작된 평균 시점" hint="영상 시작부터 걸린 시간. 신호가 없던 구간은 비어 있어요." max={maxOnset} format={duration} columns={columns((p) => p.avgAnxietyOnsetSec)} />

      <table className="w-full text-left text-xs">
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

export default function ProgressPage() {
  const pets = usePets()
  const [chosen, setChosen] = useState<number>()
  const [unit, setUnit] = useState<ProgressUnit>('WEEK')
  const petId = chosen ?? pets.data?.[0]?.petId

  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <Link to={ROUTES.home} className="text-sm text-gray-500">← 홈</Link>
      <h1 className="text-2xl font-bold">진척</h1>

      {pets.error && <p role="alert" className="text-sm text-red-600">{pets.error.message}</p>}
      {pets.isLoading && <p className="text-gray-500">불러오는 중…</p>}
      {pets.data?.length === 0 && (
        <p className="text-gray-600">
          먼저 <Link to={ROUTES.pets} className="font-semibold text-amber-600 underline">우리 아이를 등록</Link>해 주세요.
        </p>
      )}
      {petId !== undefined && (
        <>
          {pets.data!.length > 1 && (
            <label className="block text-sm font-medium text-gray-700">
              아이
              <select value={petId} onChange={(e) => setChosen(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2">
                {pets.data!.map((p) => (
                  <option key={p.petId} value={p.petId}>{p.name}</option>
                ))}
              </select>
            </label>
          )}
          <fieldset className="flex gap-4 text-sm">
            <legend className="sr-only">보는 단위</legend>
            {units.map((u) => (
              <label key={u.value} className="flex items-center gap-1">
                <input type="radio" name="unit" checked={unit === u.value} onChange={() => setUnit(u.value)} />
                {u.label}
              </label>
            ))}
          </fieldset>
          <p className="text-xs text-gray-500">최근 {WINDOW[unit]}{unit === 'WEEK' ? '주' : '일'}</p>
          <Charts petId={petId} unit={unit} />
        </>
      )}
    </main>
  )
}
