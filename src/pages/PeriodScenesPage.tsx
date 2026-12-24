import { Link, useParams } from 'react-router-dom'
import Icon from '../components/common/Icon'
import Loading from '../components/common/Loading'
import GradeBadge from '../components/report/GradeBadge'
import SceneRow from '../components/report/SceneRow'
import { ROUTES } from '../constants'
import { usePeriodClips, usePeriodReport } from '../hooks/useShare'
import { clock, dateTime, REASON_LABEL } from '../utils/report'
import { sessionPath } from '../utils/tracks'

function PeriodScenes({ reportId }: { reportId: number }) {
  const { data, error } = usePeriodClips(reportId)
  const petId = usePeriodReport(reportId).data?.petId
  if (error) return <p role="alert" className="text-sm text-danger">{error.message}</p>
  if (!data) return <Loading />
  if (!data.length) return <p className="text-sm text-muted">보여 줄 사진이 없어요. 사진은 영상을 올린 지 30일 뒤에 지워져요.</p>
  return (
    <>
      <p className="text-sm text-muted">외출마다 하나씩, {data.length}개</p>
      <ul className="grid items-start gap-3 lg:grid-cols-2">
        {data.map(({ sessionId, scene }) => {
          const range = `${clock(scene.startSec)} ~ ${clock(scene.endSec)}`
          return (
            <li key={sessionId} className="card overflow-hidden">
              <SceneRow image={scene.imageUrl} title={REASON_LABEL[scene.reason]} range={range}>
                <p className="flex flex-wrap items-center gap-2"><GradeBadge grade={scene.grade} /><b>{scene.anxietyIndex}점</b></p>
                <p className="text-xs text-muted">{dateTime(scene.startedAt)}{scene.zone && ` · ${scene.zone}에서`}</p>
                <Link to={sessionPath(sessionId, petId)} className="inline-flex min-h-11 items-center text-sm font-semibold text-violet-deep underline">리포트 보기</Link>
              </SceneRow>
            </li>
          )
        })}
      </ul>
    </>
  )
}

/** 기간 안의 외출마다 하나씩 고른 장면을 작게 모아 보는 화면 */
export default function PeriodScenesPage() {
  const reportId = Number(useParams().reportId)
  const valid = Number.isInteger(reportId) && reportId > 0
  return (
    <main className="mx-auto max-w-md space-y-5 p-5 lg:max-w-[1100px] lg:p-6">
      <Link to={valid ? ROUTES.report.replace(':reportId', String(reportId)) : ROUTES.reports} className="back"><Icon name="left" className="size-5" />기간 리포트</Link>
      <h1 className="title">주요 장면</h1>
      {valid ? <PeriodScenes key={reportId} reportId={reportId} /> : <p role="alert" className="text-sm text-danger">리포트를 찾을 수 없어요.</p>}
    </main>
  )
}
