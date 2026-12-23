import { useState } from 'react'
import { Link } from 'react-router-dom'
import PetChips from '../components/pets/PetChips'
import SessionCard from '../components/report/SessionCard'
import { ROUTES } from '../constants'
import { useAllPets } from '../hooks/usePets'
import { useSessions } from '../hooks/useSession'
import Loading from '../components/common/Loading'

const PAGE_SIZE = 20
const pager = 'btn-small'

export default function SessionsPage() {
  const [page, setPage] = useState(0)
  const [petId, setPetId] = useState<number>()
  const { data, error, isPlaceholderData } = useSessions(page, petId)
  const pets = useAllPets()
  const active = pets.data?.filter((p) => !p.deleted) ?? []
  const pages = Math.max(1, Math.ceil((data?.totalElements ?? 0) / PAGE_SIZE))

  return (
    <main className="mx-auto max-w-md space-y-5 p-5 lg:max-w-[1100px] lg:p-6">
      <h1 className="title">외출 기록</h1>
      {active.length > 1 && (
        <PetChips legend="볼 아이" all pets={active} value={petId} onChange={(id) => { setPetId(id); setPage(0) }} />
      )}

      {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
      {!data && !error && <Loading />}
      {data && !data.items.length && (
        <p className="text-muted">
          아직 기록이 없어요. <Link to={ROUTES.upload} className="link">영상 올리기</Link>
        </p>
      )}
      <ul className={`space-y-3 ${isPlaceholderData ? 'opacity-60' : ''}`}>
        {data?.items.map((s) => (
          <li key={s.sessionId}><SessionCard session={s} pets={pets.data} petId={petId} /></li>
        ))}
      </ul>
      {pages > 1 && (
        <nav className="flex items-center justify-between">
          <button type="button" onClick={() => setPage(page - 1)} disabled={page === 0} className={pager}>이전</button>
          <span className="text-sm text-muted">{page + 1} / {pages}</span>
          <button type="button" onClick={() => setPage(page + 1)} disabled={isPlaceholderData || page + 1 >= pages} className={pager}>다음</button>
        </nav>
      )}
    </main>
  )
}
