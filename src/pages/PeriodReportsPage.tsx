import { useState, type FormEvent } from 'react'
import { generatePath, Link, useNavigate } from 'react-router-dom'
import TextField from '../components/common/TextField'
import { ROUTES } from '../constants'
import { usePets } from '../hooks/usePets'
import { useCreatePeriodReport, usePeriodReports } from '../hooks/useShare'
import { toKst } from '../utils/kst'
import { rangeError } from '../utils/share'

const PAGE_SIZE = 20
const pager = 'rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:opacity-50'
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
      <form onSubmit={submit} className="space-y-3">
        <h2 className="font-semibold">새 리포트</h2>
        <div className="grid grid-cols-2 gap-2">
          <TextField label="시작일" name="fromDate" type="date" value={from} onChange={(e) => { setFrom(e.target.value); create.reset() }} />
          <TextField label="끝일" name="toDate" type="date" value={to} onChange={(e) => { setTo(e.target.value); create.reset() }} />
        </div>
        {invalid ? <p role="alert" className="text-sm text-red-600">{invalid}</p> : <p className="text-xs text-gray-500">최대 12주까지 고를 수 있어요.</p>}
        {create.error && <p role="alert" className="text-sm text-red-600">{create.error.message}</p>}
        <button type="submit" disabled={!!invalid || create.isPending} className="w-full rounded-lg bg-amber-500 py-2 font-semibold text-white disabled:opacity-50">
          {create.isPending ? '만드는 중…' : '리포트 만들기'}
        </button>
      </form>

      <section className="space-y-2">
        <h2 className="font-semibold">만든 리포트</h2>
        {reports.error && <p role="alert" className="text-sm text-red-600">{reports.error.message}</p>}
        {!reports.data && !reports.error && <p className="text-gray-500">불러오는 중…</p>}
        {reports.data?.totalElements === 0 && <p className="text-sm text-gray-600">아직 만든 리포트가 없어요.</p>}
        <ul className="space-y-2">
          {reports.data?.items.map((r) => (
            <li key={r.reportId}>
              <Link to={reportPath(r.reportId)} className="block rounded-lg border border-gray-200 px-4 py-3">
                <span className="block font-medium">{r.fromDate} ~ {r.toDate}</span>
                <span className="text-sm text-gray-500">기록 {r.sessionCount}회</span>
              </Link>
            </li>
          ))}
        </ul>
        {pages > 1 && (
          <nav className="flex items-center justify-between">
            <button type="button" onClick={() => setPage(page - 1)} disabled={page === 0} className={pager}>이전</button>
            <span className="text-sm text-gray-500">{page + 1} / {pages}</span>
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
    <main className="mx-auto max-w-md space-y-4 p-6">
      <Link to={ROUTES.home} className="text-sm text-gray-500">← 홈</Link>
      <h1 className="text-2xl font-bold">전문가 공유</h1>
      {pets.error && <p role="alert" className="text-sm text-red-600">{pets.error.message}</p>}
      {pets.isLoading && <p className="text-gray-500">불러오는 중…</p>}
      {pets.data?.length === 0 && (
        <p className="text-gray-600">
          먼저 <Link to={ROUTES.pets} className="font-semibold text-amber-600 underline">우리 아이를 등록</Link>해 주세요.
        </p>
      )}
      {pets.data && pets.data.length > 1 && (
        <label className="block text-sm font-medium text-gray-700">
          아이
          <select value={petId} onChange={(e) => setChosen(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2">
            {pets.data.map((p) => (
              <option key={p.petId} value={p.petId}>{p.name}</option>
            ))}
          </select>
        </label>
      )}
      {petId !== undefined && <Reports key={petId} petId={petId} />}
    </main>
  )
}
