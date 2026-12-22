import { useState } from 'react'
import type { SceneItem } from '../../types/upload'
import AddScene from './AddScene'
import Modal from './Modal'

const NEW = 'new'

interface Props {
  label: string
  scenes: SceneItem[]
  value: number | undefined
  onChange: (sceneId: number) => void
}

/** 장면 고르기. 목록 맨 아래에서 새 장면을 추가할 수 있다. */
export default function SceneSelect({ label, scenes, value, onChange }: Props) {
  const [adding, setAdding] = useState(false)
  return (
    <>
      <label className="block text-sm font-medium text-ink">
        {label}
        <select
          value={value ?? ''}
          onChange={(e) => (e.target.value === NEW ? setAdding(true) : onChange(Number(e.target.value)))}
          className="field mt-2.5"
        >
          {value === undefined && <option value="" disabled>장면을 골라 주세요</option>}
          {scenes.map((s) => (
            <option key={s.sceneId} value={s.sceneId}>{s.name}</option>
          ))}
          <hr />
          <option value={NEW}>＋ 새 장면 추가하기</option>
        </select>
      </label>
      {adding && (
        <Modal title="새 장면 추가하기" onClose={() => setAdding(false)}>
          <p className="text-sm text-muted">카메라를 둔 자리마다 장면을 하나씩 만들어 주세요. 같은 자리에서 찍으면 이전 외출과 비교하기 쉬워요.</p>
          <AddScene onAdded={(id) => { setAdding(false); onChange(id) }} onCancel={() => setAdding(false)} />
        </Modal>
      )}
    </>
  )
}
