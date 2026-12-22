import { useState } from 'react'
import { useCreateScene } from '../../hooks/useScenes'
import TextField from './TextField'

/** 새 장면 만들기. 다른 폼 안에서도 쓰도록 form을 쓰지 않는다. */
export default function AddScene({ onAdded }: { onAdded: (sceneId: number) => void }) {
  const createScene = useCreateScene()
  const [name, setName] = useState('')

  const add = () => {
    if (!name.trim() || createScene.isPending) return
    createScene.mutate(
      { name: name.trim() },
      { onSuccess: (scene) => { onAdded(scene.sceneId!); setName('') } },
    )
  }

  return (
    <>
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <TextField
            label="새 장면 이름"
            name="sceneName"
            maxLength={20}
            placeholder="예: 거실 캠"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return
              e.preventDefault()
              if (!e.nativeEvent.isComposing) add()
            }}
          />
        </div>
        <button type="button" onClick={add} disabled={!name.trim() || createScene.isPending} className="rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:opacity-50">
          추가
        </button>
      </div>
      {createScene.error && <p role="alert" className="text-sm text-red-600">{createScene.error.message}</p>}
    </>
  )
}
