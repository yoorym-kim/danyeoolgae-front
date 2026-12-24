import { useState } from 'react'
import { Link } from 'react-router-dom'
import TextField from '../components/common/TextField'
import Icon from '../components/common/Icon'
import PickSelect from '../components/common/PickSelect'
import PetChips from '../components/pets/PetChips'
import LengthFilter from '../components/report/LengthFilter'
import SessionCard from '../components/report/SessionCard'
import { ROUTES } from '../constants'
import { useAllPets } from '../hooks/usePets'
import { useSessions } from '../hooks/useSession'
import type { SessionSort } from '../lib/api/sessions'
import { toKst } from '../utils/kst'
import { ANY_LENGTH, rangeText, toMinutes } from '../utils/outingLength'
import Loading from '../components/common/Loading'

const PAGE_SIZE = 20
const pager = 'btn-small'
const DAY = 24 * 60 * 60 * 1000
const PERIODS = [
  { key: 'all', label: '전체' },
  { key: '7', label: '최근 7일' },
  { key: '30', label: '최근 30일' },
  { key: 'pick', label: '직접 고르기' },
] as const
const SORTS = [
  { key: 'LATEST', label: '최신순' },
  { key: 'OLDEST', label: '오래된순' },
  { key: 'ANXIETY_HIGH', label: '불안지수 높은순' },
  { key: 'ANXIETY_LOW', label: '불안지수 낮은순' },
] as const
const day = (ago = 0) => toKst(Date.now() - ago * DAY).slice(0, 10)

export default function SessionsPage() {
  const [page, setPage] = useState(0)
  const [petId, setPetId] = useState<number>()
  const [period, setPeriod] = useState<(typeof PERIODS)[number]['key']>('all')
  const [range, setRange] = useState({ from: '', to: '' })
  const [length, setLength] = useState(ANY_LENGTH)
  const [sort, setSort] = useState<SessionSort>('LATEST')
  const [picking, setPicking] = useState(false)
  const backwards = !!range.from && !!range.to && range.from > range.to
  const { data, error, isPlaceholderData } = useSessions(page, { petId, ...(backwards ? {} : range), ...toMinutes(length), sort })
  const byLength = length !== ANY_LENGTH
  const filtered = !!(range.from || range.to) || byLength
  const choose = (key: typeof period) => {
    setPeriod(key)
    setPage(0)
    // 직접 고르기로 바꾸면 보던 기간에서 이어서 고친다.
    if (key === 'all') setRange({ from: '', to: '' })
    else if (key !== 'pick') setRange({ from: day(Number(key) - 1), to: day() })
  }
  const pets = useAllPets()
  const active = pets.data?.filter((p) => !p.deleted) ?? []
  const pages = Math.max(1, Math.ceil((data?.totalElements ?? 0) / PAGE_SIZE))

  return (
    <main className="mx-auto max-w-md space-y-5 p-5 lg:max-w-[1100px] lg:p-6">
      <h1 className="title">외출 기록</h1>
      {active.length > 1 && (
        <PetChips legend="볼 아이" all pets={active} value={petId} onChange={(id) => { setPetId(id); setPage(0) }} />
      )}

      <section aria-label="정렬과 조건" className="space-y-3 rounded-3xl bg-white/35 p-2 inset-ring-1 inset-ring-white/80">
        <div className="flex gap-1.5 overflow-x-auto p-1 [scrollbar-width:none]">
          <PickSelect label="정렬" icon="sort" value={sort} options={SORTS} onChange={(key) => { setSort(key); setPage(0) }} />
          <PickSelect label="날짜" icon="calendar" value={period} options={PERIODS} onChange={choose} />
          <button type="button" onClick={() => setPicking(!picking)} aria-expanded={picking} className={`btn-small shrink-0 px-3 whitespace-nowrap ${byLength ? 'bg-lilac' : ''}`}>
            외출 시간{byLength && ` · ${rangeText(length)}`}
            <Icon name={picking ? 'close' : 'plus'} className="ml-1 size-4" />
          </button>
        </div>
        {period === 'pick' && (
          <div className="card grid grid-cols-2 gap-4 p-5 lg:max-w-lg">
            <TextField label="이날부터" name="from" type="date" max={day()} value={range.from} onChange={(e) => { setRange({ ...range, from: e.target.value }); setPage(0) }} />
            <TextField label="이날까지" name="to" type="date" max={day()} value={range.to} onChange={(e) => { setRange({ ...range, to: e.target.value }); setPage(0) }} error={backwards ? '시작일보다 빨라요' : ''} />
          </div>
        )}
        {picking && <LengthFilter value={length} onApply={(next) => { setLength(next); setPage(0); setPicking(false) }} />}
      </section>

      {data && !backwards && filtered && !!data.items.length && <p role="status" className="text-sm text-muted">찾은 외출 {data.totalElements}회</p>}
      {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
      {!data && !error && <Loading />}
      {data && !data.items.length && (
        <p className="text-muted">
          {filtered ? '조건에 맞는 외출 기록이 없어요.' : <>아직 기록이 없어요. <Link to={ROUTES.upload} className="link">영상 올리기</Link></>}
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
