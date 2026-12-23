import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants'
import { useSaveZones } from '../../hooks/useZones'
import type { ZoneDraft } from '../../types/zone'
import { toInput, zoneNameError } from '../../utils/zones'
import Icon from '../common/Icon'
import FramePicker from './FramePicker'
import ZoneCanvas from './ZoneCanvas'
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
  const [saved, setSaved] = useState(false)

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

  if (saved) {
    return (
      <section className="card mx-auto max-w-lg space-y-5 p-6">
        <div role="status" className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-calm text-calm-ink"><Icon name="check" /></span>
          <div>
            <h2 className="heading">{zones.length ? `구역 ${zones.length}개를 저장했어요` : '구역을 모두 지웠어요'}</h2>
            <p className="text-sm text-muted">{zones.length ? '다음 영상을 올릴 때 이 구역을 먼저 보여 드려요.' : '다음 영상을 올릴 때 새로 그릴 수 있어요.'}</p>
          </div>
        </div>
        {zones.length > 0 && <ZoneCanvas zones={zones} points={[]} />}
        <div className="flex flex-col gap-5 sm:flex-row">
          <button type="button" onClick={() => setSaved(false)} className="btn-line flex-1">다시 고치기</button>
          <Link to={ROUTES.upload} className="btn flex-1">영상 올리기</Link>
        </div>
      </section>
    )
  }

  return (
    <ZoneFields wide background={background} zones={zones} onChange={change} onDrawingChange={setDrawing} top={<FramePicker onPick={setBackground} />}>
      {unsaved && !drawing && <p className="text-sm text-muted">저장하지 않은 변경이 있어요.</p>}
      {save.error && <p role="alert" className="text-sm text-danger">{save.error.message}</p>}
      <button
        type="button"
        onClick={() => save.mutate(zones.map(toInput), {
          onSuccess: () => {
            setDirty(false)
            setBackground(undefined) // 고르던 영상 화면을 비우고 저장 결과를 보여 준다
            setSaved(true)
          },
        })}
        disabled={!dirty || drawing || zones.some((z) => zoneNameError(z.name)) || save.isPending}
        className="btn w-full"
      >
        {save.isPending ? '저장 중…' : '저장하기'}
      </button>
    </ZoneFields>
  )
}
