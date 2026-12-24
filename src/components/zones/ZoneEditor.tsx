import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants'
import { useSaveZones } from '../../hooks/useZones'
import type { ZoneDraft } from '../../types/zone'
import { toInput, zoneNameError } from '../../utils/zones'
import Modal from '../common/Modal'
import FramePicker from './FramePicker'
import ZoneFields from './ZoneFields'

interface Props {
  sceneId: number
  /** 지난번에 구역을 그린 화면 */
  image?: string | null
  initialZones: ZoneDraft[]
  onDirtyChange: (dirty: boolean) => void
}

/** 장면의 구역을 고쳐 저장한다. */
export default function ZoneEditor({ sceneId, image, initialZones, onDirtyChange }: Props) {
  const save = useSaveZones(sceneId)
  const [zones, setZones] = useState(initialZones)
  // 저장하면 목록의 주소가 바뀌므로 처음 받은 화면을 계속 쓴다.
  const [stored, setStored] = useState(image ?? undefined)
  const [picked, setPicked] = useState<string>()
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

  const changed = () => {
    setDirty(true)
    save.reset()
  }

  return (
    <>
      <ZoneFields
        wide
        sceneId={sceneId}
        background={picked ?? stored}
        onBroken={() => setStored(undefined)}
        zones={zones}
        onChange={(next) => { setZones(next); changed() }}
        onDrawingChange={setDrawing}
        top={<FramePicker label={picked || stored ? '배경 바꾸기' : undefined} onPick={(frame) => { setPicked(frame); changed() }} />}
      >
        {unsaved && !drawing && <p className="text-sm text-muted">저장하지 않은 변경이 있어요.</p>}
        {save.error && <p role="alert" className="text-sm text-danger">{save.error.message}</p>}
        <button
          type="button"
          onClick={() => save.mutate({ zones: zones.map(toInput), image: picked }, {
            onSuccess: () => {
              setDirty(false)
              if (picked) setStored(picked)
              setPicked(undefined)
              setSaved(true)
            },
          })}
          disabled={!dirty || drawing || zones.some((z) => zoneNameError(z.name)) || save.isPending}
          className="btn w-full"
        >
          {save.isPending ? '저장 중…' : '저장하기'}
        </button>
      </ZoneFields>
      {saved && (
        <Modal title={zones.length ? '카메라 장면 / 구역을 저장했어요!' : '구역을 모두 지웠어요'} onClose={() => setSaved(false)}>
          <p>{zones.length ? '이 장면으로 다음 영상을 올릴 때, 지정한 구역을 표시하고 분석해드려요.' : '이 장면으로 다음 영상을 올릴 때 새로 그릴 수 있어요.'}</p>
          <div className="flex flex-col items-center gap-3 pt-2">
            <Link to={`${ROUTES.upload}?sceneId=${sceneId}`} className="btn w-full">이 장면으로 영상 올리기</Link>
            <button type="button" onClick={() => setSaved(false)} className="link min-h-11 px-4 text-sm">수정하기</button>
          </div>
        </Modal>
      )}
    </>
  )
}
