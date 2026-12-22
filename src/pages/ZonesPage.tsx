import { useCallback, useEffect, useRef, useState } from 'react'
import SceneSelect from '../components/common/SceneSelect'
import ZoneEditor from '../components/zones/ZoneEditor'
import { useScenes } from '../hooks/useScenes'
import { useZones } from '../hooks/useZones'
import { setLeaveGuard } from '../utils/layout'
import { toDraft } from '../utils/zones'

function SceneZones({ sceneId, onDirtyChange }: { sceneId: number; onDirtyChange: (dirty: boolean) => void }) {
  const { data, error } = useZones(sceneId)
  if (data) return <ZoneEditor sceneId={sceneId} initialZones={data.map(toDraft)} onDirtyChange={onDirtyChange} />
  if (error) return <p role="alert" className="text-sm text-danger">{error.message}</p>
  return <p className="text-mauve">불러오는 중…</p>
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
    <main className="mx-auto max-w-md lg:max-w-[1100px] space-y-4 p-6">
      <h1 className="title">구역 지정</h1>

      {scenes.isLoading && <p className="text-mauve">불러오는 중…</p>}
      {scenes.error && <p role="alert" className="text-sm text-danger">{scenes.error.message}</p>}
      {scenes.data && (
        <div className="lg:max-w-md">
          <SceneSelect label="장면" scenes={scenes.data} value={sceneId} onChange={select} />
        </div>
      )}

      {sceneId !== undefined && <SceneZones key={sceneId} sceneId={sceneId} onDirtyChange={onDirtyChange} />}
    </main>
  )
}
