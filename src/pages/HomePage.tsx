import { Link } from 'react-router-dom'
import Greeting from '../components/common/Greeting'
import Icon from '../components/common/Icon'
import Character from '../components/common/Character'
import PetCard from '../components/pets/PetCard'
import PetMiniCard from '../components/pets/PetMiniCard'
import GradeBadge from '../components/report/GradeBadge'
import HomeNote from '../components/report/HomeNote'
import SessionCard from '../components/report/SessionCard'
import SessionFacts from '../components/report/SessionFacts'
import { ROUTES } from '../constants'
import { useAllPets, usePets } from '../hooks/usePets'
import { useSessions } from '../hooks/useSession'
import { byNewest, latestGrade, latestSession } from '../utils/layout'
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
  // 최근 것이 아직 분석 전이면 보여 줄 숫자가 없으므로, 넓은 화면에서는 분석을 마친 기록을 하나 더 둔다.
  const waiting = !latest.petGrades.length
  const before = waiting ? byNewest(data.items).find((s) => s.petGrades.length) : undefined
  const shown = before ? [latest, before] : [latest]
  return (
    <section className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="heading">최근 외출 기록</h2>
        <Link to={ROUTES.sessions} className="link text-sm">모두 보기</Link>
      </div>
      {shown.map((s) => (
        <div key={s.sessionId} className={`${s === latest ? 'flex' : 'hidden lg:flex'} flex-col ${s.petGrades.length ? 'flex-1' : ''}`}>
          <SessionCard session={s} pets={pets.data} detail={(id) => <SessionFacts sessionId={s.sessionId} petId={id} several={s.petIds.length > 1} limit={waiting || s.petIds.length > 1 ? 3 : 6} />} />
        </div>
      ))}
    </section>
  )
}

/** 홈에 보여 주는 가장 많은 마릿수. 더 있으면 프로필 화면으로 잇는다. */
const MAX_PETS = 6

/** 두 마리까지는 큰 카드, 세 마리부터 낮은 카드로 보여 준다. */
function PetProfiles() {
  const pets = usePets()
  const { data } = useSessions(0)
  if (pets.error) return <p role="alert" className="text-sm text-danger">{pets.error.message}</p>
  if (!pets.data) return <Loading />
  const small = pets.data.length > 2
  return (
    <section className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="heading">함께 사는 친구들</h2>
        <Link to={ROUTES.pets} className="link text-sm">프로필 관리</Link>
      </div>
      {!pets.data.length && <p className="text-sm text-muted">등록된 아이가 없어요. 프로필 관리에서 등록해 주세요.</p>}
      <ul className={`grid flex-1 auto-rows-fr gap-3 ${pets.data.length > 1 ? 'grid-cols-2' : ''} ${pets.data.length === 3 ? 'lg:grid-cols-1' : ''}`}>
        {pets.data.slice(0, MAX_PETS).map((p) => {
          const last = latestGrade(data?.items, p.petId)
          const badge = last && <GradeBadge grade={last.grade} />
          return <li key={p.petId} className="min-w-0">{small ? <PetMiniCard pet={p} badge={badge} /> : <PetCard pet={p} badge={badge} brief />}</li>
        })}
      </ul>
      {pets.data.length > MAX_PETS && <Link to={ROUTES.pets} className="link self-end text-sm">{pets.data.length - MAX_PETS}마리 더 보기</Link>}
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
      <div className="grid gap-7 lg:grid-cols-2 lg:gap-6">
        <PetProfiles />
        <LatestSession />
      </div>
      <HomeNote />
    </main>
  )
}
