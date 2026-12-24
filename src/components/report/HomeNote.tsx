import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants'
import { usePets, useProgress } from '../../hooks/usePets'
import { useReport, useSessions } from '../../hooks/useSession'
import type { PetProfile } from '../../types/pet'
import { toKst } from '../../utils/kst'
import { latestGrade } from '../../utils/layout'
import { petOf } from '../../utils/pet'
import { buckets, fill, shortDate } from '../../utils/progress'
import { dateTime } from '../../utils/report'
import { sessionPath } from '../../utils/tracks'
import Loading from '../common/Loading'
import PetChips from '../pets/PetChips'
import PetTag from '../pets/PetTag'
import LineChart from './LineChart'
import Steps from './Steps'

/** 그 아이의 가장 최근 리포트에 있는 제안. 표시한 것은 리포트 화면과 이어진다. */
function Plan({ petId, last }: { petId: number; last: NonNullable<ReturnType<typeof latestGrade>> }) {
  const asked = last.several ? petId : undefined
  const { data, error } = useReport(last.sessionId, true, asked)
  if (error) return <p role="alert" className="text-sm text-danger">{error.message}</p>
  if (!data) return <Loading />
  return (
    <div className="space-y-4">
      {data.recommendations.map((r) => (
        <div key={r.type} className="space-y-3">
          <p className="font-semibold">
            {r.plannedMinutes !== undefined && <span className="mr-2 font-display text-2xl">{r.plannedMinutes}분</span>}
            {r.text}
          </p>
          {!!r.steps?.length && <Steps steps={r.steps} storageKey={`dyg.steps.session-${data.sessionId}-${data.petId}`} />}
        </div>
      ))}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-muted">{dateTime(last.startedAt)} 외출 기준</span>
        <Link to={sessionPath(last.sessionId, asked)} className="link">리포트 보기</Link>
      </div>
    </div>
  )
}

/** 주 단위 평균 불안지수 */
function Trend({ petId }: { petId: number }) {
  const [now] = useState(() => Date.now())
  const keys = buckets('WEEK', now)
  const { data, error } = useProgress(petId, keys[0], toKst(now).slice(0, 10), 'WEEK')
  if (error) return <p role="alert" className="text-sm text-danger">{error.message}</p>
  if (!data) return <Loading />
  if (!data.points.length) return <p className="py-3 text-sm text-muted">최근 8주 동안 분석한 외출이 없어요.</p>
  return (
    <LineChart
      color="note"
      title="평균 불안지수 추세"
      hint="최근 8주. 평소와 비교한 상대 지표예요."
      ticks={[100, 50, 0]}
      format={String}
      points={fill(keys, data.points).map((r) => ({ label: shortDate(r.key), value: r.point?.avgAnxietyIndex ?? null }))}
    />
  )
}

function Note({ pets, items }: { pets: PetProfile[]; items: Parameters<typeof latestGrade>[0] }) {
  // 처음에는 기록이 있는 아이를 보여 준다.
  const [chosen, setChosen] = useState(() => pets.find((p) => latestGrade(items, p.petId))?.petId)
  const pet = petOf(pets, chosen) ?? pets[0]
  const last = latestGrade(items, pet.petId)
  return (
    <section aria-label="추세와 다음 외출 제안" className="space-y-4">
      {pets.length > 1 ? <PetChips legend="추세와 제안을 볼 아이" pets={pets} value={pet.petId} onChange={setChosen} /> : <PetTag pet={pet} large />}
      <div className="memo grid gap-y-6 p-5.5 lg:grid-cols-2 lg:p-8">
        <div className="flex min-w-0 flex-col gap-3 border-b border-note-line/60 pb-5 lg:border-r lg:border-b-0 lg:pr-8 lg:pb-0">
          <div className="flex-1"><Trend key={pet.petId} petId={pet.petId} /></div>
          <Link to={ROUTES.progress} className="link self-end text-sm">추세 자세히 보기</Link>
        </div>
        <div className="min-w-0 space-y-4 lg:pl-8">
          <h2 className="heading">다음 외출 제안</h2>
          {last
            ? <Plan key={`${pet.petId}-${last.sessionId}`} petId={pet.petId} last={last} />
            : <p className="py-3 text-sm text-muted">최근에 분석한 외출이 없어요. 영상을 올리면 여기에 제안을 드려요.</p>}
        </div>
      </div>
    </section>
  )
}

/** 홈의 메모지. 고른 아이의 추세와 가장 최근의 다음 외출 제안을 함께 본다. 아무 기록도 없으면 '처음 할 일'에 맡긴다. */
export default function HomeNote() {
  const pets = usePets()
  const { data } = useSessions(0)
  if (!pets.data || !data || !pets.data.some((p) => latestGrade(data.items, p.petId))) return null
  return <Note pets={pets.data} items={data.items} />
}
