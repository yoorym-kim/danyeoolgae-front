import { useState } from 'react'
import { Link } from 'react-router-dom'
import Greeting from '../components/common/Greeting'
import Icon from '../components/common/Icon'
import Character from '../components/common/Character'
import PetCard from '../components/pets/PetCard'
import GradeBadge from '../components/report/GradeBadge'
import HomePlan from '../components/report/HomePlan'
import LineChart from '../components/report/LineChart'
import SessionCard from '../components/report/SessionCard'
import { ROUTES } from '../constants'
import { useAllPets, usePets, useProgress } from '../hooks/usePets'
import { useSessions } from '../hooks/useSession'
import { toKst } from '../utils/kst'
import { latestGrade, latestSession } from '../utils/layout'
import { buckets, fill, shortDate } from '../utils/progress'
import Loading from '../components/common/Loading'

/** 기록이 없을 때 처음 할 일 */
function FirstSteps() {
  const pets = usePets()
  const steps = [
    { to: ROUTES.pets, label: '반려동물 등록', done: !!pets.data?.length },
    { to: ROUTES.upload, label: '영상 올리기', done: false },
  ]
  return (
    <section className="space-y-3">
      <h2 className="heading">처음 할 일</h2>
      <p className="text-sm text-muted">두 가지만 하면 첫 리포트를 받아 볼 수 있어요.</p>
      <ol className="card divide-y divide-line px-5 py-2">
        {steps.map((step) => (
          <li key={step.to}>
            <Link to={step.to} className="group flex h-14 items-center gap-3 font-semibold">
              <span aria-hidden="true" className={`flex size-6 shrink-0 items-center justify-center rounded-full ${step.done ? 'bg-ink text-white' : 'bg-white inset-ring-[1.5px] inset-ring-edge'}`}>
                {step.done && <Icon name="check" className="size-4" />}
              </span>
              <span className={`min-w-0 flex-1 ${step.done ? 'text-muted line-through' : 'group-hover:underline'}`}>{step.label}</span>
              {step.done ? <span className="text-sm text-muted">완료</span> : <Icon name="right" className="size-5" />}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

function LatestSession() {
  const { data, error } = useSessions(0)
  const pets = useAllPets()
  if (error) return <p role="alert" className="text-sm text-danger">{error.message}</p>
  if (!data) return <Loading />
  const latest = latestSession(data.items)
  if (!latest) return <FirstSteps />
  return (
    <section className="space-y-3">
      <h2 className="heading">최근 외출 기록</h2>
      <SessionCard session={latest} pets={pets.data} />
      <Link to={ROUTES.sessions} className="link inline-block text-sm">외출 기록 모두 보기</Link>
    </section>
  )
}

/** 아이마다 프로필과 최근 외출에서 본 모습을 카드로 보여 준다. */
function PetProfiles() {
  const pets = usePets()
  const { data } = useSessions(0)
  if (pets.error) return <p role="alert" className="text-sm text-danger">{pets.error.message}</p>
  if (!pets.data) return <Loading />
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="heading">함께 사는 친구들</h2>
        <Link to={ROUTES.pets} className="link text-sm">프로필 관리</Link>
      </div>
      {!pets.data.length && <p className="text-sm text-muted">등록된 아이가 없어요. 프로필 관리에서 등록해 주세요.</p>}
      <ul className={`grid gap-3 lg:gap-4 ${pets.data.length > 1 ? 'grid-cols-2' : ''}`}>
        {pets.data.map((p) => {
          const last = latestGrade(data?.items, p.petId)
          return (
            <li key={p.petId}>
              <PetCard
                pet={p}
                badge={last && <GradeBadge grade={last.grade} />}
                brief
              />
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** 주 단위 평균 불안지수. 여러 마리면 첫 아이를 보여 준다. */
function RecentTrend() {
  const [now] = useState(() => Date.now())
  const keys = buckets('WEEK', now)
  const pets = usePets()
  const pet = pets.data?.[0]
  const { data, error } = useProgress(pet?.petId, keys[0], toKst(now).slice(0, 10), 'WEEK')
  if (error) return <p role="alert" className="text-sm text-danger">{error.message}</p>
  if (!pet || !data?.points.length) return null

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="heading">{pet.name}의 추세</h2>
        <Link to={ROUTES.progress} className="link text-sm">자세히 보기</Link>
      </div>
      <LineChart
        color="anxiety"
        title="평균 불안지수"
        hint="최근 8주. 평소와 비교한 상대 지표예요."
        ticks={[100, 50, 0]}
        format={String}
        points={fill(keys, data.points).map((r) => ({ label: shortDate(r.key), value: r.point?.avgAnxietyIndex ?? null }))}
      />
    </section>
  )
}

export default function HomePage() {
  return (
    <main className="space-y-6 p-5 lg:p-6">
      <Greeting />
      <section className="card relative flex items-end justify-between bg-linear-120 from-[#ffced4]/75 to-[#ffe2de]/45 p-5.5 lg:p-10">
        <div className="flex min-h-44 min-w-0 flex-1 flex-col items-start justify-between gap-6">
          <p className="text-lg leading-normal font-bold text-balance break-keep lg:text-2xl lg:leading-normal">평소와 달라진 순간을 <br className="hidden lg:block" />장면과 수치로 보여 드려요</p>
          <Link to={ROUTES.upload} className="btn gap-2 px-5 whitespace-nowrap">
            <Icon name="upload" className="size-5" />
            영상 올리기
          </Link>
        </div>
        <div aria-hidden="true" className="-mr-1 flex shrink-0 items-end gap-10 lg:mr-10">
          <Character name="wave" className="w-22 min-[360px]:w-30 lg:w-40" />
          <Character name="cat" className="hidden w-26 lg:block" />
        </div>
      </section>
      <div className="flex flex-col gap-7 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
        <div className="space-y-7">
          <PetProfiles />
          <HomePlan />
        </div>
        <div className="space-y-7">
          <LatestSession />
          <RecentTrend />
        </div>
      </div>
    </main>
  )
}
