import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import ProgressBar from '../components/common/ProgressBar'
import Character from '../components/common/Character'
import PetAvatar from '../components/pets/PetAvatar'
import PetChips from '../components/pets/PetChips'
import PetTag from '../components/pets/PetTag'
import Reanalyze from '../components/report/Reanalyze'
import ReportView from '../components/report/ReportView'
import StartTime from '../components/report/StartTime'
import TrackAssign from '../components/report/TrackAssign'
import ShareReport from '../components/share/ShareReport'
import { ROUTES } from '../constants'
import { useAllPets } from '../hooks/usePets'
import { useReport, useSessionStatus, useSummary } from '../hooks/useSession'
import { ApiError } from '../lib/api/client'
import { petIntro, petOf } from '../utils/pet'
import { inProgress, STATUS_LABEL, WAITING_NOTE } from '../utils/report'
import { reportPet } from '../utils/tracks'
import Icon from '../components/common/Icon'
import Loading from '../components/common/Loading'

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

  const startedAt = session.data && <StartTime sessionId={sessionId} startedAt={session.data.startedAt} />
  const pet = petOf(sessionPets, petId)
  const unassigned = report.error instanceof ApiError && report.error.code === 'PETS_NOT_ASSIGNED'

  if (needsAssignment || unassigned || reassigning) {
    if (pets.error) return <p role="alert" className="text-sm text-danger">{pets.error.message}</p>
    if (!pets.data) return <Loading />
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
          <section aria-label="리포트의 주인공" className="relative flex items-center gap-4">
            {report.data && <div className="absolute -top-16 right-0"><ShareReport sessionId={sessionId} petId={pet.petId} petName={pet.name} day={session.data.startedAt.slice(0, 10)} /></div>}
            <PetAvatar pet={pet} className="size-20 rounded-3xl" />
            <div className="min-w-0">
              <h2 className="text-xl font-bold break-all">{pet.name}</h2>
              <p className="text-sm text-muted">{petIntro(pet)}</p>
              {startedAt}
            </div>
          </section>
        )}
        {multi && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <PetChips legend="아이 선택" pets={sessionPets} value={petId} onChange={(id) => setParams({ petId: String(id) }, { replace: true })} />
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
              <span className="text-muted print:hidden">이 아이가 아닌가요?</span>
              <button type="button" onClick={() => setReassigning(true)} className="btn-small">영상에 나온 아이 다시 지정하기</button>
            </div>
          </div>
        )}
        {multi && !found ? (
          <p role="status" className="text-ink">이 외출에서 찾지 못했어요.</p>
        ) : report.data ? (
          <ReportView report={report.data} petId={multi ? petId : undefined} summary={summary.data} summaryError={summary.error?.message} />
        ) : error ? (
          <p role="alert" className="text-sm text-danger">{error.message}</p>
        ) : (
          <Loading />
        )}
      </>
    )
  }
  if (error) {
    return <p role="alert" className="text-sm text-danger">{error.message}</p>
  }
  if (!session.data) return <Loading />

  return (
    <section className="card space-y-4 p-5">
      <p className="flex flex-wrap gap-2">{sessionPets.map((p) => <PetTag key={p.petId} pet={p} large />)}</p>
      {startedAt}
      <p role="status" className="heading space-y-2">
        {inProgress(session.data.status) && <Character name="pace" className="mb-3 w-20" />}
        {STATUS_LABEL[session.data.status]}
      </p>
      {session.data.status === 'ANALYZING' && <ProgressBar label="분석 진행률" ratio={session.data.progress ?? 0} />}
      {session.data.status === 'FAILED' ? (
        <>
          <p className="text-sm text-muted">영상 분석을 마치지 못했어요. 올린 영상으로 다시 분석해 보고, 또 실패하면 영상이 재생되는지 확인하고 다시 올려 주세요.</p>
          <Reanalyze sessionId={sessionId} />
          <Link to={ROUTES.upload} className="btn-line w-full">영상 다시 올리기</Link>
        </>
      ) : (
        <p className="text-sm text-muted">{session.data.status === 'ENDED' && `${WAITING_NOTE} `}분석이 끝나면 리포트가 여기에 나타나요.</p>
      )}
    </section>
  )
}

export default function SessionPage() {
  const sessionId = Number(useParams().sessionId)
  return (
    <main className="mx-auto max-w-md space-y-5 p-5 lg:max-w-[1100px] lg:p-6 print:max-w-none print:space-y-3 print:p-0">
      <Link to={ROUTES.sessions} className="back"><Icon name="left" className="size-5" />외출 기록</Link>
      <h1 className="title">세션 리포트</h1>
      {Number.isInteger(sessionId) && sessionId > 0 ? (
        <Session key={sessionId} sessionId={sessionId} />
      ) : (
        <p role="alert" className="text-sm text-danger">세션을 찾을 수 없어요.</p>
      )}
    </main>
  )
}
