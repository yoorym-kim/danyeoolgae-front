import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import ProgressBar from '../components/common/ProgressBar'
import ReportView from '../components/report/ReportView'
import TrackAssign from '../components/report/TrackAssign'
import { ROUTES } from '../constants'
import { usePets } from '../hooks/usePets'
import { useReport, useSessionStatus, useSummary } from '../hooks/useSession'
import { ApiError } from '../lib/api/client'
import { dateTime, STATUS_LABEL } from '../utils/report'
import { reportPet } from '../utils/tracks'

function Session({ sessionId }: { sessionId: number }) {
  const session = useSessionStatus(sessionId)
  const pets = usePets()
  const [params, setParams] = useSearchParams()
  const [reassigning, setReassigning] = useState(false)
  const analyzed = session.data?.status === 'ANALYZED'
  const petIds = session.data?.petIds ?? []
  const multi = petIds.length > 1
  const { petId, found } = reportPet(petIds, session.data?.petGrades ?? [], params.get('petId'))
  const needsAssignment = !!session.data?.needsAssignment
  const load = analyzed && !needsAssignment && (!multi || found)
  const report = useReport(sessionId, load, multi ? petId : undefined)
  const summary = useSummary(sessionId, load, multi ? petId : undefined)
  const sessionPets = (pets.data ?? []).filter((p) => petIds.includes(p.petId!))

  const startedAt = session.data && <p className="text-sm text-gray-600">외출 시작 {dateTime(session.data.startedAt)}</p>
  const unassigned = report.error instanceof ApiError && report.error.code === 'PETS_NOT_ASSIGNED'

  if (needsAssignment || unassigned || reassigning) {
    if (pets.error) return <p role="alert" className="text-sm text-red-600">{pets.error.message}</p>
    if (!pets.data) return <p className="text-gray-500">불러오는 중…</p>
    return (
      <>
        {startedAt}
        <TrackAssign
          sessionId={sessionId}
          pets={sessionPets}
          onDone={() => setReassigning(false)}
          onCancel={reassigning ? () => setReassigning(false) : undefined}
        />
      </>
    )
  }

  const error = session.data ? report.error : session.error
  if (session.data && analyzed) {
    return (
      <>
        {startedAt}
        {multi && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <fieldset className="flex flex-wrap gap-2">
              <legend className="sr-only">아이 선택</legend>
              {sessionPets.map((p) => (
                <label key={p.petId} className="cursor-pointer rounded-lg border border-gray-300 px-3 py-2 text-sm has-checked:border-gray-900 has-checked:font-bold">
                  <input type="radio" name="pet" className="mr-1" checked={p.petId === petId} onChange={() => setParams({ petId: String(p.petId) }, { replace: true })} />
                  {p.name}
                </label>
              ))}
            </fieldset>
            <button type="button" onClick={() => setReassigning(true)} className="rounded-lg border border-gray-300 px-3 py-2 text-sm">다시 지정</button>
          </div>
        )}
        {multi && !found ? (
          <p role="status" className="text-gray-700">이 외출에서 찾지 못했어요.</p>
        ) : report.data ? (
          <ReportView report={report.data} summary={summary.data} summaryError={summary.error?.message} />
        ) : error ? (
          <p role="alert" className="text-sm text-red-600">{error.message}</p>
        ) : (
          <p className="text-gray-500">불러오는 중…</p>
        )}
      </>
    )
  }
  if (error) {
    return <p role="alert" className="text-sm text-red-600">{error.message}</p>
  }
  if (!session.data) return <p className="text-gray-500">불러오는 중…</p>

  return (
    <section className="space-y-3">
      {startedAt}
      <p role="status">{STATUS_LABEL[session.data.status]}</p>
      {session.data.status === 'ANALYZING' && <ProgressBar label="분석 진행률" ratio={session.data.progress ?? 0} />}
      {session.data.status !== 'FAILED' && <p className="text-sm text-gray-500">분석이 끝나면 리포트가 여기에 나타나요.</p>}
    </section>
  )
}

export default function SessionPage() {
  const sessionId = Number(useParams().sessionId)
  return (
    <main className="mx-auto max-w-md lg:max-w-[1100px] space-y-4 p-6">
      <Link to={ROUTES.sessions} className="text-sm text-gray-500">← 외출 기록</Link>
      <h1 className="text-2xl font-bold">세션 리포트</h1>
      {Number.isInteger(sessionId) && sessionId > 0 ? (
        <Session key={sessionId} sessionId={sessionId} />
      ) : (
        <p role="alert" className="text-sm text-red-600">세션을 찾을 수 없어요.</p>
      )}
    </main>
  )
}
