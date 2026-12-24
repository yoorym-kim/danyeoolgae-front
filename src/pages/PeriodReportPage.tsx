import { Link, useParams } from 'react-router-dom'
import PetTag from '../components/pets/PetTag'
import TrendCharts from '../components/report/TrendCharts'
import ClipCard from '../components/share/ClipCard'
import ClipGrid from '../components/share/ClipGrid'
import PeriodSummary from '../components/share/PeriodSummary'
import ShareLinks from '../components/share/ShareLinks'
import { ROUTES } from '../constants'
import { useIsOwner } from '../hooks/useHousehold'
import { useAllPets } from '../hooks/usePets'
import { usePeriodReport } from '../hooks/useShare'
import { fill } from '../utils/progress'
import { petOf } from '../utils/pet'
import { mainClips } from '../utils/scenes'
import { weekKeys } from '../utils/share'
import { sessionPath } from '../utils/tracks'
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
      <PeriodSummary report={data} owner={owner} />
      <TrendCharts rows={fill(weekKeys(data.fromDate, data.toDate), data.trend)} period="그 주의 월요일" />
      {!!data.clips.length && (
        <ClipGrid more={ROUTES.reportScenes.replace(':reportId', String(reportId))} hint="불안지수가 높은 외출의 장면이에요. 사진은 영상을 올린 지 30일 뒤에 지워져요.">
          {mainClips(data.clips).map(({ sessionId, scene }) => (
            <ClipCard key={sessionId} clip={scene}>
              <Link to={sessionPath(sessionId, data.petId)} className="btn-small mt-auto self-start">리포트에서 영상 보기</Link>
            </ClipCard>
          ))}
        </ClipGrid>
      )}
      <p role="note" className="text-xs text-muted">{data.disclaimer}</p>
      {owner && <ShareLinks target={{ reportId }} clips={data.clips} hint="링크를 가진 사람은 로그인 없이 아이 이름과 이 기간의 추이 요약을 볼 수 있어요. 대표 장면 사진은 고르지 않으면 보이지 않아요." message={`${petOf(pets.data, data.petId)?.name ?? '우리 아이'}의 ${data.fromDate} ~ ${data.toDate} 리포트예요.`} />}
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
