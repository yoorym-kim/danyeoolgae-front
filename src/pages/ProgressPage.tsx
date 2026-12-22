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

  if (error) return <p role="alert" className="text-sm text-danger">{error.message}</p>
  if (!data) return <p className="text-mauve">불러오는 중…</p>
  if (!data.points.length) {
    return <p className="text-mauve">이 기간에는 점수가 있는 기록이 없어요.</p>
  }

  return <TrendCharts rows={fill(keys, data.points)} period={unit === 'WEEK' ? '그 주의 월요일' : '날짜'} />
}

export default function ProgressPage() {
  const pets = usePets()
  const [chosen, setChosen] = useState<number>()
  const [unit, setUnit] = useState<ProgressUnit>('WEEK')
  const petId = chosen ?? pets.data?.[0]?.petId

  return (
    <main className="mx-auto max-w-md lg:max-w-[1100px] space-y-4 p-6">
      <h1 className="title">진척</h1>

      {pets.error && <p role="alert" className="text-sm text-danger">{pets.error.message}</p>}
      {pets.isLoading && <p className="text-mauve">불러오는 중…</p>}
      {pets.data?.length === 0 && (
        <p className="text-mauve">
          먼저 <Link to={ROUTES.pets} className="link">우리 아이를 등록</Link>해 주세요.
        </p>
      )}
      {petId !== undefined && (
        <>
          {pets.data!.length > 1 && (
            <label className="block text-sm font-medium text-plum lg:max-w-xs">
              아이
              <select value={petId} onChange={(e) => setChosen(Number(e.target.value))} className="field mt-1">
                {pets.data!.map((p) => (
                  <option key={p.petId} value={p.petId}>{p.name}</option>
                ))}
              </select>
            </label>
          )}
          <fieldset className="flex gap-2">
            <legend className="sr-only">보는 단위</legend>
            {units.map((u) => (
              <label key={u.value} className="chip">
                <input type="radio" name="unit" className="sr-only" checked={unit === u.value} onChange={() => setUnit(u.value)} />
                {u.label}
              </label>
            ))}
          </fieldset>
          <p className="text-xs text-mauve">최근 {WINDOW[unit]}{unit === 'WEEK' ? '주' : '일'}</p>
          <Charts petId={petId} unit={unit} />
        </>
      )}
    </main>
  )
}
