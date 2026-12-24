import { useState, type FormEvent } from 'react'
import { generatePath, Link, useNavigate } from 'react-router-dom'
import TextField from '../components/common/TextField'
import PetChips from '../components/pets/PetChips'
import RangeCalendar from '../components/share/RangeCalendar'
import { ROUTES } from '../constants'
import { usePets } from '../hooks/usePets'
import { useCreatePeriodReport, usePeriodReports } from '../hooks/useShare'
import { toKst } from '../utils/kst'
import { rangeError } from '../utils/share'
import Loading from '../components/common/Loading'

const PAGE_SIZE = 20
const pager = 'btn-small'
const reportPath = (reportId: number) => generatePath(ROUTES.report, { reportId: String(reportId) })
const today = () => toKst(Date.now()).slice(0, 10)
const weeksAgo = (weeks: number) => toKst(Date.now() - weeks * 7 * 24 * 60 * 60 * 1000).slice(0, 10)

function Reports({ petId }: { petId: number }) {
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const reports = usePeriodReports(petId, page, PAGE_SIZE)
  const pages = Math.max(1, Math.ceil((reports.data?.totalElements ?? 0) / PAGE_SIZE))
  const create = useCreatePeriodReport(petId)
  const [from, setFrom] = useState(() => weeksAgo(4))
  const [to, setTo] = useState(today)
  const invalid = rangeError(from, to)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (invalid) return
    create.mutate({ fromDate: from, toDate: to }, { onSuccess: (r) => navigate(reportPath(r.reportId)) })
  }

  return (
    <>
      <form onSubmit={submit} className="card space-y-4 p-5">
        <h2 className="heading">새 리포트</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="시작일" name="fromDate" type="date" value={from} onChange={(e) => { setFrom(e.target.value); create.reset() }} />
          <TextField label="끝일" name="toDate" type="date" value={to} onChange={(e) => { setTo(e.target.value); create.reset() }} />
        </div>
        <RangeCalendar petId={petId} from={from} to={to} today={today()} onChange={(a, b) => { setFrom(a); setTo(b); create.reset() }} />
        {invalid ? <p role="alert" className="text-sm text-danger">{invalid}</p> : <p className="text-xs text-muted">최대 12주까지 고를 수 있어요.</p>}
        {create.error && <p role="alert" className="text-sm text-danger">{create.error.message}</p>}
        <button type="submit" disabled={!!invalid || create.isPending} className="btn w-full">
          {create.isPending ? '만드는 중…' : '리포트 만들기'}
        </button>
      </form>

      <section className="space-y-2">
        <h2 className="heading">만든 리포트</h2>
        {reports.error && <p role="alert" className="text-sm text-danger">{reports.error.message}</p>}
        {!reports.data && !reports.error && <Loading />}
        {reports.data?.totalElements === 0 && <p className="text-sm text-muted">아직 만든 리포트가 없어요.</p>}
        <ul className="space-y-3">
          {reports.data?.items.map((r) => (
            <li key={r.reportId}>
              <Link to={reportPath(r.reportId)} className="card card-link block px-5 py-4">
                <span className="block font-medium">{r.fromDate} ~ {r.toDate}</span>
                <span className="text-sm text-muted">기록 {r.sessionCount}회</span>
              </Link>
            </li>
          ))}
        </ul>
        {pages > 1 && (
          <nav className="flex items-center justify-between">
            <button type="button" onClick={() => setPage(page - 1)} disabled={page === 0} className={pager}>이전</button>
            <span className="text-sm text-muted">{page + 1} / {pages}</span>
            <button type="button" onClick={() => setPage(page + 1)} disabled={reports.isPlaceholderData || page + 1 >= pages} className={pager}>다음</button>
          </nav>
        )}
      </section>
    </>
  )
}

export default function PeriodReportsPage() {
  const pets = usePets()
  const [chosen, setChosen] = useState<number>()
  const petId = chosen ?? pets.data?.[0]?.petId

  return (
    <main className="mx-auto max-w-md space-y-5 p-5 lg:max-w-lg lg:p-6">
      <h1 className="title">전문가 공유</h1>
      {pets.error && <p role="alert" className="text-sm text-danger">{pets.error.message}</p>}
      {pets.isLoading && <Loading />}
      {pets.data?.length === 0 && (
        <p className="text-muted">
          먼저 <Link to={ROUTES.pets} className="link">반려동물을 등록</Link>해 주세요.
        </p>
      )}
      {pets.data && pets.data.length > 1 && (
        <PetChips legend="아이" pets={pets.data} value={petId} onChange={setChosen} />
      )}
      {petId !== undefined && <Reports key={petId} petId={petId} />}
    </main>
  )
}
