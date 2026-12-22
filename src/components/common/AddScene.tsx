import { useState } from 'react'
import { useCreateScene } from '../../hooks/useScenes'
import TextField from './TextField'

/** 새 장면 만들기. 다른 폼 안에서도 쓰도록 form을 쓰지 않는다. */
export default function AddScene({ onAdded, onCancel }: { onAdded: (sceneId: number) => void; onCancel: () => void }) {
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
      <div className="space-y-4">
        <div>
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
        {createScene.error && <p role="alert" className="text-sm text-danger">{createScene.error.message}</p>}
        <div className="flex gap-4">
          <button type="button" onClick={onCancel} className="btn-line flex-1">취소</button>
          <button type="button" onClick={add} disabled={!name.trim() || createScene.isPending} className="btn flex-1">
            {createScene.isPending ? '추가 중…' : '추가하기'}
          </button>
        </div>
      </div>
    </>
  )
}
