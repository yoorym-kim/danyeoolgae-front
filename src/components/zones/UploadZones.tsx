import { useState } from 'react'
import type { ZoneDraft } from '../../types/zone'
import Modal from '../common/Modal'
import FramePicker from './FramePicker'
import ZoneCanvas from './ZoneCanvas'
import ZoneFields from './ZoneFields'

interface Props {
  file: File
  sceneId?: number
  /** 고른 영상의 한 장면. 읽는 중이면 undefined, 알아서 뽑지 못했으면 null */
  frame: string | null | undefined
  /** 알아서 뽑지 못해 직접 고른 화면 */
  onPick: (frame: string) => void
  zones: ZoneDraft[]
  /** 장면에 저장된 구역이 있는지. 없으면 처음 그린 구역을 묻지 않고 저장한다 */
  hasSaved: boolean
  /** 고친 구역을 장면에도 저장할지. 고치지 않았으면 undefined */
  save: boolean | undefined
  onChange: (zones: ZoneDraft[]) => void
  onSaveChange: (save: boolean) => void
  /** 구역을 고치는 중인지. 그동안에는 올리기를 막는다 */
  onEditingChange: (editing: boolean) => void
}

/** 올릴 영상의 화면에서 구역을 확인하고 고친다. 지난 기록의 구역은 바뀌지 않는다. */
export default function UploadZones({ file, sceneId, frame, onPick, zones, hasSaved, save, onChange, onSaveChange, onEditingChange }: Props) {
  const [editing, setEditing] = useState(false)
  const [drawing, setDrawing] = useState(false)
  const [before, setBefore] = useState(zones)
  const [asking, setAsking] = useState(false)
  if (frame === undefined) return <p role="status" className="text-sm text-muted">영상 화면을 불러오는 중…</p>
  const background = frame ?? undefined

  const start = () => {
    setBefore(zones)
    setEditing(true)
    onEditingChange(true)
  }
  const close = () => {
    setEditing(false)
    setAsking(false)
    onEditingChange(false)
  }
  const finish = () => {
    if (zones === before) return close()
    // 구역을 모두 지우면 장면의 구역은 그대로 두고 이번에만 구역 없이 분석한다.
    if (hasSaved && zones.length) return setAsking(true)
    onSaveChange(zones.length > 0)
    close()
  }
  const choose = (value: boolean) => {
    onSaveChange(value)
    close()
  }

  if (editing) {
    return (
      <section aria-label="구역 수정" className="-mx-2 space-y-5 rounded-[1.75rem] bg-lilac/80 p-4 inset-ring-2 inset-ring-violet/40">
        <h2 className="heading">구역 수정</h2>
        {!background && <FramePicker playing={file} onPick={onPick} />}
        <ZoneFields sceneId={sceneId} background={background} zones={zones} onChange={onChange} onDrawingChange={setDrawing} />
        <button type="button" onClick={finish} disabled={drawing} className="btn w-full">구역 수정 완료</button>
        {asking && (
          <Modal title="고친 구역을 어떻게 쓸까요?" onClose={() => setAsking(false)}>
            <p className="text-sm text-muted">카메라 자리가 바뀌었다면 구역도 함께 바꿔 두는 편이 좋아요.</p>
            <div className="flex flex-col gap-4">
              <button type="button" onClick={() => choose(false)} className="btn-line w-full">이번에만 적용</button>
              <button type="button" onClick={() => choose(true)} className="btn w-full">카메라 구역도 업데이트</button>
            </div>
          </Modal>
        )}
      </section>
    )
  }

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-sm font-bold">구역 확인</h2>
        <p className="text-sm text-muted">
          {zones.length === 0
            ? '현관, 소파처럼 머문 시간이 궁금한 곳을 그려 주세요. 그리지 않아도 올릴 수 있어요.'
            : save === undefined
              ? '저장된 구역을 이 영상 화면에 겹쳤어요. 카메라 위치나 방향이 달라졌으면 고쳐 주세요.'
              : save
                ? '이 구역으로 분석하고, 카메라에 저장된 구역도 바꿔요.'
                : '이 구역은 이번 영상에만 써요. 카메라에 저장된 구역은 그대로예요.'}
        </p>
      </div>
      {background ? (
        <ZoneCanvas background={background} zones={zones} points={[]} />
      ) : (
        <>
          <p className="text-sm text-muted">구역을 그리려면 영상을 재생해 배경으로 쓸 장면을 골라 주세요. 재생되지 않으면 같은 자리에서 찍은 사진을 골라도 돼요.</p>
          <FramePicker playing={file} onPick={onPick} />
        </>
      )}
      <div className="flex flex-wrap gap-4">
        <button type="button" onClick={start} disabled={!background && !zones.length} className="btn-small">{zones.length ? '구역 수정' : '구역 그리기'}</button>
        {zones.length > 0 && <button type="button" onClick={() => { start(); onChange([]) }} className="btn-small">모두 지우고 새로 그리기</button>}
      </div>
    </section>
  )
}
