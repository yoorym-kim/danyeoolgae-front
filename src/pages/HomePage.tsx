import { useState } from 'react'
import { Link } from 'react-router-dom'
import Greeting from '../components/common/Greeting'
import Icon from '../components/common/Icon'
import HomeScene from '../components/common/HomeScene'
import PetCard from '../components/pets/PetCard'
import PetTag from '../components/pets/PetTag'
import GradeBadge from '../components/report/GradeBadge'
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
      <ol className="notepad mt-6">
        {steps.map((step) => (
          <li key={step.to}>
            <Link to={step.to} className="group flex h-14 items-center gap-3 font-semibold">
              <span aria-hidden="true" className={`flex size-6 shrink-0 items-center justify-center border-2 border-ink ${step.done ? 'bg-grape text-white' : 'bg-white'}`}>
                {step.done && <Icon name="check" className="size-4.5" />}
              </span>
              <span className={`min-w-0 flex-1 ${step.done ? 'text-muted line-through' : 'group-hover:underline'}`}>{step.label}</span>
              {step.done ? <span className="text-sm text-muted">완료</span> : <span aria-hidden="true">›</span>}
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
      <ul className="space-y-6">
        {pets.data.map((p) => {
          const last = latestGrade(data?.items, p.petId)
          return (
            <li key={p.petId}>
              <PetCard
                pet={p}
                badge={last && <span className="flex items-center gap-1.5 text-xs text-muted">{shortDate(last.startedAt.slice(0, 10))} 외출 <GradeBadge grade={last.grade} /></span>}
              />
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** 넓은 화면에서 최근 외출 옆에 두는 주 단위 평균 불안지수. 여러 마리면 첫 아이를 보여 준다. */
function RecentProgress() {
  const [now] = useState(() => Date.now())
  const keys = buckets('WEEK', now)
  const pets = usePets()
  const pet = pets.data?.[0]
  const { data, error } = useProgress(pet?.petId, keys[0], toKst(now).slice(0, 10), 'WEEK')

  return (
    <section className="hidden space-y-3 lg:block">
      <h2 className="heading">최근 진척 <PetTag pet={pet} /></h2>
      {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
      {data && !data.points.length && <p className="text-sm text-muted">이 기간에는 점수가 있는 기록이 없어요.</p>}
      {!!data?.points.length && (
        <LineChart
          color="anxiety"
          title="평균 불안지수"
          hint="0~100. 이 아이의 평소와 비교한 상대 지표예요."
          max={100}
          format={String}
          points={fill(keys, data.points).map((r) => ({ label: shortDate(r.key), value: r.point?.avgAnxietyIndex ?? null }))}
        />
      )}
      <Link to={ROUTES.progress} className="link text-sm">진척 자세히 보기</Link>
    </section>
  )
}

export default function HomePage() {
  return (
    <main className="mx-auto max-w-md lg:max-w-[1100px] space-y-6 p-6">
      <section className="on-lavender pixel-box [--px:3px] sm:flex sm:items-center sm:justify-between">
        <div className="space-y-4 p-6 sm:pb-8 lg:p-10">
          <Greeting />
          <p className="text-muted">혼자 있는 시간의 행동을 AI가 분석해, 평소와 달라진 순간을 장면과 수치로 보여 드려요.</p>
          <Link to={ROUTES.upload} className="btn w-full gap-2 sm:w-auto">
            <Icon name="upload" className="size-4.5" />
            영상 올리기
          </Link>
        </div>
        <HomeScene className="mx-auto mb-6 w-full max-w-72 sm:mx-0 sm:mb-0 sm:max-w-80 lg:mr-8 lg:max-w-96" />
      </section>
      <div className="flex flex-col gap-8 lg:grid lg:grid-cols-2 lg:items-start">
        <PetProfiles />
        <div className="space-y-6">
          <LatestSession />
          <RecentProgress />
        </div>
      </div>
    </main>
  )
}
