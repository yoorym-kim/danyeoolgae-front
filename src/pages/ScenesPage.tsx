import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import Icon from '../components/common/Icon'
import Loading from '../components/common/Loading'
import SceneRow from '../components/report/SceneRow'
import ScenePlayer from '../components/report/ScenePlayer'
import { useRecordView, useSessionScenes } from '../hooks/useSession'
import { clock, REASON_LABEL } from '../utils/report'
import { sceneKind } from '../utils/scenes'
import { sessionPath } from '../utils/tracks'

function Scenes({ sessionId, petId }: { sessionId: number; petId?: number }) {
  const { data, error } = useSessionScenes(sessionId, petId)
  const onPlay = useRecordView(sessionId)
  const [playing, setPlaying] = useState<number>()
  const [broken, setBroken] = useState(false)
  if (error) return <p role="alert" className="text-sm text-danger">{error.message}</p>
  if (!data) return <Loading />
  if (!data.scenes.length) return <p className="text-sm text-muted">아이가 화면에 거의 보이지 않아 고를 장면이 없어요.</p>
  const video = broken ? null : data.videoUrl
  return (
    <>
      <p className="text-sm text-muted">
        {data.scenes.length}개 · {data.videoDeleted ? '보관 기간이 지나 영상과 사진을 지웠어요.' : video ? '사진을 누르면 그 구간의 영상이 재생돼요.' : '영상은 이 브라우저에서 재생할 수 없어요.'}
      </p>
      <ul className="grid items-start gap-3 lg:grid-cols-2">
        {data.scenes.map((s, i) => {
          const range = `${clock(s.startSec)} ~ ${clock(s.endSec)}`
          const kind = sceneKind(s)
          return (
            <li key={`${s.kind}-${s.startSec}`} className="card overflow-hidden">
              {playing === i && video && (
                <ScenePlayer src={video} label={`${kind} ${range}`} startSec={s.startSec} endSec={s.endSec} onPlay={onPlay} onError={() => setBroken(true)} />
              )}
              <SceneRow image={s.snapshotUrl} title={kind} range={range} onPlay={video && playing !== i ? () => setPlaying(i) : undefined}>
                <p className="text-muted">{range}{s.zone && ` · ${s.zone}에서`}</p>
                {!!s.reasons.length && <p className="text-xs font-semibold text-violet-deep">{s.reasons.map((r) => REASON_LABEL[r]).join(' · ')}</p>}
              </SceneRow>
            </li>
          )
        })}
      </ul>
    </>
  )
}

/** 외출 하나의 주요 장면을 작게 모아 보는 화면. 리포트에는 이 가운데 몇 개만 나온다. */
export default function ScenesPage() {
  const sessionId = Number(useParams().sessionId)
  const pet = Number(useSearchParams()[0].get('petId')) || undefined
  const valid = Number.isInteger(sessionId) && sessionId > 0
  return (
    <main className="mx-auto max-w-md space-y-5 p-5 lg:max-w-[1100px] lg:p-6">
      <Link to={sessionPath(sessionId, pet)} className="back"><Icon name="left" className="size-5" />세션 리포트</Link>
      <h1 className="title">주요 장면</h1>
      {valid ? <Scenes key={`${sessionId}-${pet}`} sessionId={sessionId} petId={pet} /> : <p role="alert" className="text-sm text-danger">세션을 찾을 수 없어요.</p>}
    </main>
  )
}
