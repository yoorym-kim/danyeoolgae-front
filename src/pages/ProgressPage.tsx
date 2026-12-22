import { useState } from 'react'
import { Link } from 'react-router-dom'
import TrendCharts from '../components/report/TrendCharts'
import { ROUTES } from '../constants'
import { usePets, useProgress } from '../hooks/usePets'
import type { ProgressUnit } from '../types/report'
import { toKst } from '../utils/kst'
import { buckets, fill, WINDOW } from '../utils/progress'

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

  return <TrendCharts rows={fill(keys, data.points)} period={unit === 'WEEK' ? '그 주의 월요일' : '날짜'} />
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
