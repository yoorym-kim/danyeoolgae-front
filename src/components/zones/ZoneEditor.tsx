import { useEffect, useState } from 'react'
import { useSaveZones } from '../../hooks/useZones'
import type { ZoneDraft } from '../../types/zone'
import { toInput, zoneNameError } from '../../utils/zones'
import FramePicker from './FramePicker'
import ZoneFields from './ZoneFields'

interface Props {
  sceneId: number
  initialZones: ZoneDraft[]
  onDirtyChange: (dirty: boolean) => void
}

/** 장면의 구역을 고쳐 저장한다. */
export default function ZoneEditor({ sceneId, initialZones, onDirtyChange }: Props) {
  const save = useSaveZones(sceneId)
  const [zones, setZones] = useState(initialZones)
  const [background, setBackground] = useState<string>()
  const [drawing, setDrawing] = useState(false)
  const [dirty, setDirty] = useState(false)

  const unsaved = dirty || drawing
  useEffect(() => {
    onDirtyChange(unsaved)
    if (!unsaved) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unsaved, onDirtyChange])

  const change = (next: ZoneDraft[]) => {
    setZones(next)
    setDirty(true)
    save.reset()
  }

  return (
    <ZoneFields wide background={background} zones={zones} onChange={change} onDrawingChange={setDrawing} top={<FramePicker onPick={setBackground} />}>
      {unsaved && !drawing && <p className="text-sm text-muted">저장하지 않은 변경이 있어요.</p>}
      {save.error && <p role="alert" className="text-sm text-danger">{save.error.message}</p>}
      {save.isSuccess && !unsaved && <p role="status" className="text-sm text-muted">저장했어요.</p>}
      <button
        type="button"
        onClick={() => save.mutate(zones.map(toInput), { onSuccess: () => setDirty(false) })}
        disabled={!dirty || drawing || zones.some((z) => zoneNameError(z.name)) || save.isPending}
        className="btn w-full"
      >
        {save.isPending ? '저장 중…' : '저장하기'}
      </button>
    </ZoneFields>
  )
}
