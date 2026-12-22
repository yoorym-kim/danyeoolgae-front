import { useQueries } from '@tanstack/react-query'
import { generatePath, Link } from 'react-router-dom'
import GradeBadge from '../components/report/GradeBadge'
import { ROUTES } from '../constants'
import { usePets } from '../hooks/usePets'
import { useScenes } from '../hooks/useScenes'
import { useSessions } from '../hooks/useSession'
import { getZones } from '../lib/api/scenes'
import { latestSession } from '../utils/layout'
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
    <section className="space-y-2">
      <h2 className="font-semibold">처음 할 일</h2>
      <p className="text-sm text-gray-600">아직 외출 기록이 없어요. 아래 순서로 시작해 보세요.</p>
      <ol className="space-y-2">
        {steps.map((step, i) => (
          <li key={step.to}>
            <Link to={step.to} className="flex justify-between gap-2 rounded-lg border border-gray-200 px-4 py-3">
              <span className="font-medium">{i + 1}. {step.label}</span>
              {step.done && <span className="text-sm text-gray-600"><span aria-hidden="true">✓ </span>완료</span>}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

function LatestSession() {
  const { data, error } = useSessions(0)
  if (error) return <p role="alert" className="text-sm text-red-600">{error.message}</p>
  if (!data) return <p className="text-gray-500">불러오는 중…</p>
  const latest = latestSession(data.items)
  if (!latest) return <FirstSteps />
  return (
    <section className="space-y-2">
      <h2 className="font-semibold">최근 외출 기록</h2>
      <Link to={generatePath(ROUTES.session, { sessionId: String(latest.sessionId) })} className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 px-4 py-3">
        <span>
          <span className="block font-medium">{dateTime(latest.startedAt)}</span>
          <span className="text-sm text-gray-500">{latest.status && STATUS_LABEL[latest.status]}</span>
        </span>
        <GradeBadge grade={latest.grade} />
      </Link>
    </section>
  )
}

export default function HomePage() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h1 className="sr-only">홈</h1>
      <p className="text-gray-600">외출한 시간을 읽어 주는 반려견 케어 기록</p>
      <LatestSession />
      <Link to={ROUTES.upload} className="block rounded-lg bg-amber-500 px-4 py-2 text-center font-semibold text-white">
        영상 올리기
      </Link>
    </main>
  )
}
