import { useQueries } from '@tanstack/react-query'
import { useState } from 'react'
import { generatePath, Link } from 'react-router-dom'
import Icon from '../components/common/Icon'
import WaitingDog from '../components/common/WaitingDog'
import ColumnChart from '../components/report/ColumnChart'
import SessionGrades from '../components/report/SessionGrades'
import { ROUTES } from '../constants'
import { usePets, useProgress } from '../hooks/usePets'
import { useScenes } from '../hooks/useScenes'
import { useSessions } from '../hooks/useSession'
import { getZones } from '../lib/api/scenes'
import { toKst } from '../utils/kst'
import { latestSession } from '../utils/layout'
import { buckets, fill, shortDate } from '../utils/progress'
import { dateTime, STATUS_LABEL } from '../utils/report'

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
      <p className="text-sm text-mauve">아직 외출 기록이 없어요. 아래 순서로 시작해 보세요.</p>
      <ol className="space-y-2">
        {steps.map((step, i) => (
          <li key={step.to}>
            <Link to={step.to} className="card card-link flex items-center justify-between gap-3 px-5 py-4">
              <span className="font-medium">{i + 1}. {step.label}</span>
              {step.done && <span className="text-sm text-mauve"><span aria-hidden="true">✓ </span>완료</span>}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

function LatestSession() {
  const { data, error } = useSessions(0)
  const pets = usePets()
  if (error) return <p role="alert" className="text-sm text-danger">{error.message}</p>
  if (!data) return <p className="text-mauve">불러오는 중…</p>
  const latest = latestSession(data.items)
  if (!latest) return <FirstSteps />
  return (
    <section className="space-y-3">
      <h2 className="heading">최근 외출 기록</h2>
      <Link to={generatePath(ROUTES.session, { sessionId: String(latest.sessionId) })} className="card card-link flex items-center justify-between gap-3 px-5 py-4">
        <span>
          <span className="block font-medium">{dateTime(latest.startedAt)}</span>
          <span className="text-sm text-mauve">{latest.status && STATUS_LABEL[latest.status]}</span>
        </span>
        <SessionGrades session={latest} pets={pets.data} />
      </Link>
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
      <h2 className="heading">최근 진척{pet && ` · ${pet.name}`}</h2>
      {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
      {data && !data.points.length && <p className="text-sm text-mauve">이 기간에는 점수가 있는 기록이 없어요.</p>}
      {!!data?.points.length && (
        <ColumnChart
          title="평균 불안지수"
          hint="0~100. 이 아이의 평소와 비교한 상대 지표예요."
          max={100}
          format={String}
          columns={fill(keys, data.points).map((r) => ({ label: shortDate(r.key), value: r.point?.avgAnxietyIndex ?? null }))}
        />
      )}
      <Link to={ROUTES.progress} className="link text-sm">진척 자세히 보기</Link>
    </section>
  )
}

export default function HomePage() {
  return (
    <main className="mx-auto max-w-md lg:max-w-[1100px] space-y-6 p-6">
      <h1 className="sr-only">홈</h1>
      <section className="on-plum overflow-hidden rounded-4xl sm:flex sm:items-end sm:justify-between">
        <div className="space-y-4 p-6 sm:pb-8 lg:p-10">
          <p className="font-display text-3xl leading-snug lg:text-4xl">혼자 있던 시간,<br />오늘은 어땠을까요?</p>
          <p className="text-mauve">외출한 시간을 읽어 주는 반려견 케어 기록</p>
          <Link to={ROUTES.upload} className="btn w-full gap-2 sm:w-auto">
            <Icon name="upload" className="size-5" />
            영상 올리기
          </Link>
        </div>
        <WaitingDog className="mx-auto w-full max-w-72 sm:mx-0 sm:max-w-80 lg:mr-8 lg:max-w-96" />
      </section>
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
        <LatestSession />
        <RecentProgress />
      </div>
    </main>
  )
}
