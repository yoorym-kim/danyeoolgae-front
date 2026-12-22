import { useCallback, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import AddScene from '../components/common/AddScene'
import ZoneEditor from '../components/zones/ZoneEditor'
import { ROUTES } from '../constants'
import { useScenes } from '../hooks/useScenes'
import { useZones } from '../hooks/useZones'
import { toDraft } from '../utils/zones'

function SceneZones({ sceneId, onDirtyChange }: { sceneId: number; onDirtyChange: (dirty: boolean) => void }) {
  const { data, error } = useZones(sceneId)
  if (data) return <ZoneEditor sceneId={sceneId} initialZones={data.map(toDraft)} onDirtyChange={onDirtyChange} />
  if (error) return <p role="alert" className="text-sm text-red-600">{error.message}</p>
  return <p className="text-gray-500">불러오는 중…</p>
}

export default function ZonesPage() {
  const scenes = useScenes()
  const [chosen, setChosen] = useState<number>()
  const dirty = useRef(false)
  const onDirtyChange = useCallback((d: boolean) => {
    dirty.current = d
  }, [])

  const sceneId = chosen ?? scenes.data?.[0]?.sceneId
  const discardOk = () => !dirty.current || window.confirm('저장하지 않은 변경을 버릴까요?')
  const select = (id: number) => {
    if (discardOk()) setChosen(id)
  }

  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <Link to={ROUTES.home} onClick={(e) => { if (!discardOk()) e.preventDefault() }} className="text-sm text-gray-500">← 홈</Link>
      <h1 className="text-2xl font-bold">구역 지정</h1>

      {scenes.isLoading && <p className="text-gray-500">불러오는 중…</p>}
      {scenes.error && <p role="alert" className="text-sm text-red-600">{scenes.error.message}</p>}
      {!!scenes.data?.length && (
        <label className="block text-sm font-medium text-gray-700">
          장면
          <select value={sceneId} onChange={(e) => select(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2">
            {scenes.data.map((s) => (
              <option key={s.sceneId} value={s.sceneId}>{s.name}</option>
            ))}
          </select>
        </label>
      )}
      {scenes.data && <AddScene onAdded={select} />}

      {sceneId !== undefined && <SceneZones key={sceneId} sceneId={sceneId} onDirtyChange={onDirtyChange} />}
    </main>
  )
}
