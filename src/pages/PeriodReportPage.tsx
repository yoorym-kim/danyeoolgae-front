import { Link, useParams } from 'react-router-dom'
import PetTag from '../components/pets/PetTag'
import TrendCharts from '../components/report/TrendCharts'
import ShareLinks from '../components/share/ShareLinks'
import { ROUTES } from '../constants'
import { useIsOwner } from '../hooks/useHousehold'
import { useAllPets } from '../hooks/usePets'
import { usePeriodReport } from '../hooks/useShare'
import { fill } from '../utils/progress'
import { petOf } from '../utils/pet'
import { weekKeys } from '../utils/share'
import Icon from '../components/common/Icon'
import Loading from '../components/common/Loading'

function PeriodReport({ reportId }: { reportId: number }) {
  const { data, error } = usePeriodReport(reportId)
  const pets = useAllPets()
  const owner = useIsOwner()
  if (error) return <p role="alert" className="text-sm text-danger">{error.message}</p>
  if (!data) return <Loading />
  return (
    <>
      <p className="flex flex-wrap items-center gap-2 text-muted">
        <PetTag pet={petOf(pets.data, data.petId)} large />
        {data.fromDate} ~ {data.toDate} · 기록 {data.sessionCount}회
      </p>
      <TrendCharts rows={fill(weekKeys(data.fromDate, data.toDate), data.trend)} period="그 주의 월요일" />
      <p role="note" className="text-xs text-muted">{data.disclaimer}</p>
      {owner && <ShareLinks reportId={reportId} />}
    </>
  )
}

export default function PeriodReportPage() {
  const reportId = Number(useParams().reportId)
  return (
    <main className="mx-auto max-w-md space-y-5 p-5 lg:max-w-[1100px] lg:p-6">
      <Link to={ROUTES.reports} className="back"><Icon name="left" className="size-5" />전문가 공유</Link>
      <h1 className="title">기간 리포트</h1>
      {Number.isInteger(reportId) && reportId > 0 ? (
        <PeriodReport key={reportId} reportId={reportId} />
      ) : (
        <p role="alert" className="text-sm text-danger">리포트를 찾을 수 없어요.</p>
      )}
    </main>
  )
}
