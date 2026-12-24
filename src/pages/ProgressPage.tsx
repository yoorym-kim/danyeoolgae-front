import { useState } from 'react'
import { Link } from 'react-router-dom'
import PetChips from '../components/pets/PetChips'
import PetTag from '../components/pets/PetTag'
import PlaceStats from '../components/report/PlaceStats'
import ViewStats from '../components/report/ViewStats'
import TrendCharts from '../components/report/TrendCharts'
import { ROUTES } from '../constants'
import { usePets, usePlaces, useProgress, useViews } from '../hooks/usePets'
import type { ProgressUnit } from '../types/report'
import { toKst } from '../utils/kst'
import { buckets, fill, WINDOW } from '../utils/progress'
import Loading from '../components/common/Loading'

const units: { value: ProgressUnit; label: string }[] = [
  { value: 'WEEK', label: '주간' },
  { value: 'DAY', label: '일간' },
]

function Charts({ petId, unit }: { petId: number; unit: ProgressUnit }) {
  const [now] = useState(() => Date.now())
  const keys = buckets(unit, now)
  const today = toKst(now).slice(0, 10)
  const { data, error } = useProgress(petId, keys[0], today, unit)
  const places = usePlaces(petId, keys[0], today, unit)
  const views = useViews(petId, keys[0], today, unit)
  const period = unit === 'WEEK' ? '그 주의 월요일' : '날짜'

  if (error) return <p role="alert" className="text-sm text-danger">{error.message}</p>
  if (!data) return <Loading />
  if (!data.points.length) {
    return <p className="text-muted">이 기간에는 점수가 있는 기록이 없어요.</p>
  }

  return (
    <div className="space-y-4 lg:space-y-6">
      <TrendCharts rows={fill(keys, data.points)} period={period} />
      {places.data && <PlaceStats places={places.data.places} period={period} />}
      {views.data && <ViewStats keys={keys} points={views.data.points} />}
      {places.error && <p role="alert" className="text-sm text-danger">{places.error.message}</p>}
    </div>
  )
}

export default function ProgressPage() {
  const pets = usePets()
  const [chosen, setChosen] = useState<number>()
  const [unit, setUnit] = useState<ProgressUnit>('WEEK')
  const petId = chosen ?? pets.data?.[0]?.petId

  return (
    <main className="mx-auto max-w-md space-y-5 p-5 lg:max-w-[1100px] lg:p-6">
      <h1 className="title">추세</h1>

      {pets.error && <p role="alert" className="text-sm text-danger">{pets.error.message}</p>}
      {pets.isLoading && <Loading />}
      {pets.data?.length === 0 && (
        <p className="text-muted">
          먼저 <Link to={ROUTES.pets} className="link">반려동물을 등록</Link>해 주세요.
        </p>
      )}
      {petId !== undefined && (
        <>
          {pets.data!.length === 1 && <PetTag pet={pets.data![0]} large />}
          {pets.data!.length > 1 && (
            <PetChips legend="아이" pets={pets.data!} value={petId} onChange={setChosen} />
          )}
          <fieldset>
            <legend className="sr-only">보는 단위</legend>
            <div className="segment lg:max-w-xs">
              {units.map((u) => (
                <label key={u.value}>
                  <input type="radio" name="unit" className="sr-only" checked={unit === u.value} onChange={() => setUnit(u.value)} />
                  {u.label}
                </label>
              ))}
            </div>
          </fieldset>
          <p className="text-xs text-muted">최근 {WINDOW[unit]}{unit === 'WEEK' ? '주' : '일'}</p>
          <Charts petId={petId} unit={unit} />
        </>
      )}
    </main>
  )
}
