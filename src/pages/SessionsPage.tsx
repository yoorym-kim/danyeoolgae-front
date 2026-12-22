import { useState } from 'react'
import { generatePath, Link } from 'react-router-dom'
import SessionGrades from '../components/report/SessionGrades'
import { ROUTES } from '../constants'
import { usePets } from '../hooks/usePets'
import { useSessions } from '../hooks/useSession'
import { dateTime, STATUS_LABEL } from '../utils/report'

const PAGE_SIZE = 20
const pager = 'btn-small'

export default function SessionsPage() {
  const [page, setPage] = useState(0)
  const { data, error, isPlaceholderData } = useSessions(page)
  const pets = usePets()
  const petNames = (ids: number[] = []) =>
    ids.map((id) => pets.data?.find((p) => p.petId === id)?.name).filter(Boolean).join(', ')
  const pages = Math.max(1, Math.ceil((data?.totalElements ?? 0) / PAGE_SIZE))

  return (
    <main className="mx-auto max-w-md lg:max-w-[1100px] space-y-4 p-6">
      <h1 className="title">외출 기록</h1>

      {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
      {!data && !error && <p className="text-mauve">불러오는 중…</p>}
      {data && !data.items?.length && (
        <p className="text-mauve">
          아직 기록이 없어요. <Link to={ROUTES.upload} className="link">영상 올리기</Link>
        </p>
      )}
      <ul className="space-y-2">
        {data?.items?.map((s) => (
          <li key={s.sessionId}>
            <Link to={generatePath(ROUTES.session, { sessionId: String(s.sessionId) })} className="card card-link flex items-center justify-between gap-3 px-5 py-4">
              <span>
                <span className="block font-medium">{dateTime(s.startedAt)}</span>
                <span className="text-sm text-mauve">
                  {[petNames(s.petIds), s.status && STATUS_LABEL[s.status]].filter(Boolean).join(' · ')}
                </span>
              </span>
              <SessionGrades session={s} pets={pets.data} />
            </Link>
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <nav className="flex items-center justify-between">
          <button type="button" onClick={() => setPage(page - 1)} disabled={page === 0} className={pager}>이전</button>
          <span className="text-sm text-mauve">{page + 1} / {pages}</span>
          <button type="button" onClick={() => setPage(page + 1)} disabled={isPlaceholderData || page + 1 >= pages} className={pager}>다음</button>
        </nav>
      )}
    </main>
  )
}
