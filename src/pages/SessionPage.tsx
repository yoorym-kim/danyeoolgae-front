import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import ProgressBar from '../components/common/ProgressBar'
import Spinner from '../components/common/Spinner'
import PetAvatar from '../components/pets/PetAvatar'
import PetChips from '../components/pets/PetChips'
import PetTag from '../components/pets/PetTag'
import ReportView from '../components/report/ReportView'
import TrackAssign from '../components/report/TrackAssign'
import { ROUTES } from '../constants'
import { useAllPets } from '../hooks/usePets'
import { useReport, useSessionStatus, useSummary } from '../hooks/useSession'
import { ApiError } from '../lib/api/client'
import { petIntro, petOf } from '../utils/pet'
import { dateTime, inProgress, STATUS_LABEL } from '../utils/report'
import { reportPet } from '../utils/tracks'

function Session({ sessionId }: { sessionId: number }) {
  const session = useSessionStatus(sessionId)
  const pets = useAllPets()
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
  const sessionPets = (pets.data ?? []).filter((p) => petIds.includes(p.petId))

  const startedAt = session.data && <p className="text-sm text-mauve">외출 시작 {dateTime(session.data.startedAt)}</p>
  const pet = petOf(sessionPets, petId)
  const unassigned = report.error instanceof ApiError && report.error.code === 'PETS_NOT_ASSIGNED'

  if (needsAssignment || unassigned || reassigning) {
    if (pets.error) return <p role="alert" className="text-sm text-danger">{pets.error.message}</p>
    if (!pets.data) return <p className="text-mauve">불러오는 중…</p>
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
        {pet && (
          <section aria-label="리포트의 주인공" className="flex items-center gap-4">
            <PetAvatar pet={pet} className="size-20 rounded-3xl border-4 border-white shadow-card" />
            <div className="min-w-0">
              <h2 className="font-display text-2xl break-all">{pet.name}</h2>
              <p className="text-sm text-mauve">{petIntro(pet)}</p>
              {startedAt}
            </div>
          </section>
        )}
        {multi && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <PetChips legend="아이 선택" pets={sessionPets} value={petId} onChange={(id) => setParams({ petId: String(id) }, { replace: true })} />
            <button type="button" onClick={() => setReassigning(true)} className="btn-small">다시 지정</button>
          </div>
        )}
        {multi && !found ? (
          <p role="status" className="text-plum">이 외출에서 찾지 못했어요.</p>
        ) : report.data ? (
          <ReportView report={report.data} petId={multi ? petId : undefined} summary={summary.data} summaryError={summary.error?.message} />
        ) : error ? (
          <p role="alert" className="text-sm text-danger">{error.message}</p>
        ) : (
          <p className="text-mauve">불러오는 중…</p>
        )}
      </>
    )
  }
  if (error) {
    return <p role="alert" className="text-sm text-danger">{error.message}</p>
  }
  if (!session.data) return <p className="text-mauve">불러오는 중…</p>

  return (
    <section className="card space-y-4 p-5">
      <p className="flex flex-wrap gap-2">{sessionPets.map((p) => <PetTag key={p.petId} pet={p} large />)}</p>
      {startedAt}
      <p role="status" className="heading flex items-center gap-3">
        {inProgress(session.data.status) && <Spinner className="size-8" />}
        {STATUS_LABEL[session.data.status]}
      </p>
      {session.data.status === 'ANALYZING' && <ProgressBar label="분석 진행률" ratio={session.data.progress ?? 0} />}
      {session.data.status !== 'FAILED' && <p className="text-sm text-mauve">분석이 끝나면 리포트가 여기에 나타나요.</p>}
    </section>
  )
}

export default function SessionPage() {
  const sessionId = Number(useParams().sessionId)
  return (
    <main className="mx-auto max-w-md lg:max-w-[1100px] space-y-4 p-6">
      <Link to={ROUTES.sessions} className="back">‹ 외출 기록</Link>
      <h1 className="title">세션 리포트</h1>
      {Number.isInteger(sessionId) && sessionId > 0 ? (
        <Session key={sessionId} sessionId={sessionId} />
      ) : (
        <p role="alert" className="text-sm text-danger">세션을 찾을 수 없어요.</p>
      )}
    </main>
  )
}
