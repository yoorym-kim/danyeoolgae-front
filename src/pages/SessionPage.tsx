import { Link, useParams } from 'react-router-dom'
import ProgressBar from '../components/common/ProgressBar'
import ReportView from '../components/report/ReportView'
import { ROUTES } from '../constants'
import { useReport, useSessionStatus, useSummary } from '../hooks/useSession'
import { ApiError } from '../lib/api/client'
import { dateTime, STATUS_LABEL } from '../utils/report'

function Session({ sessionId }: { sessionId: number }) {
  const session = useSessionStatus(sessionId)
  const analyzed = session.data?.status === 'ANALYZED'
  const report = useReport(sessionId, analyzed)
  const summary = useSummary(sessionId, analyzed)

  const startedAt = session.data && <p className="text-sm text-gray-600">외출 시작 {dateTime(session.data.startedAt)}</p>

  if (report.data) {
    return (
      <>
        {startedAt}
        <ReportView report={report.data} summary={summary.data} summaryError={summary.error?.message} />
      </>
    )
  }
  const error = session.data ? report.error : session.error
  if (error) {
    const notReady = error instanceof ApiError && error.code === 'INVALID_SESSION_STATE'
    return <p role="alert" className="text-sm text-red-600">{notReady ? '아직 분석이 끝나지 않았어요.' : error.message}</p>
  }
  if (!session.data || analyzed) return <p className="text-gray-500">불러오는 중…</p>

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
