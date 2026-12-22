import { useState } from 'react'
import { generatePath, Link } from 'react-router-dom'
import GradeBadge from '../components/report/GradeBadge'
import { ROUTES } from '../constants'
import { usePets } from '../hooks/usePets'
import { useSessions } from '../hooks/useSession'
import { dateTime, STATUS_LABEL } from '../utils/report'

const PAGE_SIZE = 20
const pager = 'rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:opacity-50'

export default function SessionsPage() {
  const [page, setPage] = useState(0)
  const { data, error, isPlaceholderData } = useSessions(page)
  const pets = usePets()
  const petNames = (ids: number[] = []) =>
    ids.map((id) => pets.data?.find((p) => p.petId === id)?.name).filter(Boolean).join(', ')
  const pages = Math.max(1, Math.ceil((data?.totalElements ?? 0) / PAGE_SIZE))

  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <Link to={ROUTES.home} className="text-sm text-gray-500">← 홈</Link>
      <h1 className="text-2xl font-bold">외출 기록</h1>

      {error && <p role="alert" className="text-sm text-red-600">{error.message}</p>}
      {!data && !error && <p className="text-gray-500">불러오는 중…</p>}
      {data && !data.items?.length && (
        <p className="text-gray-600">
          아직 기록이 없어요. <Link to={ROUTES.upload} className="font-semibold text-amber-600 underline">영상 올리기</Link>
        </p>
      )}
      <ul className="space-y-2">
        {data?.items?.map((s) => (
          <li key={s.sessionId}>
            <Link to={generatePath(ROUTES.session, { sessionId: String(s.sessionId) })} className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 px-4 py-3">
              <span>
                <span className="block font-medium">{dateTime(s.startedAt)}</span>
                <span className="text-sm text-gray-500">
                  {[petNames(s.petIds), s.status && STATUS_LABEL[s.status]].filter(Boolean).join(' · ')}
                </span>
              </span>
              <GradeBadge grade={s.grade} />
            </Link>
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <nav className="flex items-center justify-between">
          <button type="button" onClick={() => setPage(page - 1)} disabled={page === 0} className={pager}>이전</button>
          <span className="text-sm text-gray-500">{page + 1} / {pages}</span>
          <button type="button" onClick={() => setPage(page + 1)} disabled={isPlaceholderData || page + 1 >= pages} className={pager}>다음</button>
        </nav>
      )}
    </main>
  )
}
