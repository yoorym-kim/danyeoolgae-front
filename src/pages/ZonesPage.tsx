import { useCallback, useEffect, useRef, useState } from 'react'
import SceneSelect from '../components/common/SceneSelect'
import ZoneEditor from '../components/zones/ZoneEditor'
import { useScenes } from '../hooks/useScenes'
import { useZones } from '../hooks/useZones'
import { setLeaveGuard } from '../utils/layout'
import { toDraft } from '../utils/zones'
import Loading from '../components/common/Loading'

function SceneZones({ sceneId, image, onDirtyChange }: { sceneId: number; image?: string | null; onDirtyChange: (dirty: boolean) => void }) {
  const { data, error } = useZones(sceneId)
  if (data) return <ZoneEditor sceneId={sceneId} image={image} initialZones={data.map(toDraft)} onDirtyChange={onDirtyChange} />
  if (error) return <p role="alert" className="text-sm text-danger">{error.message}</p>
  return <Loading />
}

export default function ZonesPage() {
  const scenes = useScenes()
  const [chosen, setChosen] = useState<number>()
  const dirty = useRef(false)
  const onDirtyChange = useCallback((d: boolean) => {
    dirty.current = d
  }, [])

  const sceneId = chosen ?? scenes.data?.[0]?.sceneId
  const discardOk = useCallback(() => !dirty.current || window.confirm('저장하지 않은 변경을 버릴까요?'), [])
  useEffect(() => setLeaveGuard(discardOk), [discardOk])
  const select = (id: number) => {
    if (discardOk()) setChosen(id)
  }

  return (
    <main className="mx-auto max-w-md space-y-5 p-5 lg:max-w-[1100px] lg:p-6">
      <h1 className="title">카메라/구역 관리</h1>
      <p className="text-muted">카메라를 둔 자리마다 화면과 구역을 저장해 두면 다음 영상을 올릴 때 겹쳐 보여 드려요. 지난 외출 기록은 바뀌지 않아요.</p>

      {scenes.isLoading && <Loading />}
      {scenes.error && <p role="alert" className="text-sm text-danger">{scenes.error.message}</p>}
      {scenes.data && (
        <div className="lg:max-w-md">
          <SceneSelect label="카메라 장면" scenes={scenes.data} value={sceneId} onChange={select} />
        </div>
      )}

      {sceneId !== undefined && <SceneZones key={sceneId} sceneId={sceneId} image={scenes.data?.find((s) => s.sceneId === sceneId)?.imageUrl} onDirtyChange={onDirtyChange} />}
    </main>
  )
}
