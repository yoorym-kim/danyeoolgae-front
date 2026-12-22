import { useQueries } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Greeting from '../components/common/Greeting'
import Icon from '../components/common/Icon'
import WaitingPets from '../components/common/WaitingPets'
import PetCard from '../components/pets/PetCard'
import PetTag from '../components/pets/PetTag'
import GradeBadge from '../components/report/GradeBadge'
import LineChart from '../components/report/LineChart'
import SessionCard from '../components/report/SessionCard'
import { ROUTES } from '../constants'
import { useAllPets, usePets, useProgress } from '../hooks/usePets'
import { useScenes } from '../hooks/useScenes'
import { useSessions } from '../hooks/useSession'
import { getZones } from '../lib/api/scenes'
import { toKst } from '../utils/kst'
import { latestGrade, latestSession } from '../utils/layout'
import { buckets, fill, shortDate } from '../utils/progress'
import Loading from '../components/common/Loading'

/** 기록이 없을 때 처음 할 일 */
function FirstSteps() {
  const pets = usePets()
  const scenes = useScenes()
  const zones = useQueries({
    queries: (scenes.data ?? []).map((s) => ({ queryKey: ['zones', s.sceneId], queryFn: () => getZones(s.sceneId!), gcTime: 0 })),
  })
  const steps = [
    { to: ROUTES.pets, label: '우리 아이 등록', done: !!pets.data?.length },
    { to: ROUTES.zones, label: '구역 지정', done: zones.some((z) => !!z.data?.length) },
    { to: ROUTES.upload, label: '영상 올리기', done: false },
  ]
  return (
    <section className="space-y-3">
      <h2 className="heading">처음 할 일</h2>
      <p className="text-sm text-muted">아직 외출 기록이 없어요. 아래 순서로 시작해 보세요.</p>
      <ol className="space-y-5">
        {steps.map((step, i) => (
          <li key={step.to}>
            <Link to={step.to} className="card card-link flex items-center justify-between gap-3 px-5 py-4">
              <span className="font-medium">{i + 1}. {step.label}</span>
              {step.done && <span className="text-sm text-muted"><span aria-hidden="true">✓ </span>완료</span>}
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

/** 아이마다 사진, 이름, 소개와 가장 최근 등급을 카드로 보여 준다. */
function OurPets() {
  const pets = usePets()
  const { data } = useSessions(0)
  if (pets.error) return <p role="alert" className="text-sm text-danger">{pets.error.message}</p>
  if (!pets.data) return <Loading />
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="heading">우리 아이들</h2>
        <Link to={ROUTES.pets} className="link text-sm">관리하기</Link>
      </div>
      {!pets.data.length && <p className="text-sm text-muted">등록된 아이가 없어요. 관리하기에서 등록해 주세요.</p>}
      <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-2 lg:gap-6">
        {pets.data.map((p) => {
          const last = latestGrade(data?.items, p.petId)
          return (
            <li key={p.petId}>
              <PetCard pet={p}>
                {last && (
                  <span className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-muted">
                    {shortDate(last.startedAt.slice(0, 10))} 외출 <GradeBadge grade={last.grade} />
                  </span>
                )}
              </PetCard>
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
          <p className="text-muted">외출 영상을 올리면 우리 아이가 언제 불안해하고 언제 편안했는지 리포트로 알려 드려요.</p>
          <Link to={ROUTES.upload} className="btn w-full gap-2 sm:w-auto">
            <Icon name="upload" className="size-4.5" />
            영상 올리기
          </Link>
        </div>
        <WaitingPets className="mx-auto w-full max-w-72 sm:mx-0 sm:max-w-80 lg:mr-8 lg:max-w-96" />
      </section>
      <div className="flex flex-col gap-8 lg:grid lg:grid-cols-2 lg:items-start">
        <OurPets />
        <div className="space-y-6">
          <LatestSession />
          <RecentProgress />
        </div>
      </div>
    </main>
  )
}
