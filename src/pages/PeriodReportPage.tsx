import { Link, useParams } from 'react-router-dom'
import TrendCharts from '../components/report/TrendCharts'
import ShareLinks from '../components/share/ShareLinks'
import { ROUTES } from '../constants'
import { usePets } from '../hooks/usePets'
import { usePeriodReport } from '../hooks/useShare'
import { fill } from '../utils/progress'
import { petName } from '../utils/pet'
import { weekKeys } from '../utils/share'

function PeriodReport({ reportId }: { reportId: number }) {
  const { data, error } = usePeriodReport(reportId)
  const pets = usePets()
  if (error) return <p role="alert" className="text-sm text-red-600">{error.message}</p>
  if (!data) return <p className="text-gray-500">불러오는 중…</p>
  return (
    <>
      <p className="text-gray-600">
        {[petName(pets.data, data.petId), `${data.fromDate} ~ ${data.toDate}`, `기록 ${data.sessionCount}회`].filter(Boolean).join(' · ')}
      </p>
      <TrendCharts rows={fill(weekKeys(data.fromDate, data.toDate), data.trend)} period="그 주의 월요일" />
      <p role="note" className="text-xs text-gray-600">{data.disclaimer}</p>
      <ShareLinks reportId={reportId} />
    </>
  )
}

export default function PeriodReportPage() {
  const reportId = Number(useParams().reportId)
  return (
    <main className="mx-auto max-w-md lg:max-w-[1100px] space-y-4 p-6">
      <Link to={ROUTES.reports} className="text-sm text-gray-500">← 전문가 공유</Link>
      <h1 className="text-2xl font-bold">기간 리포트</h1>
      {Number.isInteger(reportId) && reportId > 0 ? (
        <PeriodReport key={reportId} reportId={reportId} />
      ) : (
        <p role="alert" className="text-sm text-red-600">리포트를 찾을 수 없어요.</p>
      )}
    </main>
  )
}
