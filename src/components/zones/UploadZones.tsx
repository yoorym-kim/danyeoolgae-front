import { useState } from 'react'
import type { ZoneDraft } from '../../types/zone'
import FramePicker from './FramePicker'
import ZoneCanvas from './ZoneCanvas'
import ZoneFields from './ZoneFields'

interface Props {
  /** 고른 영상의 한 장면. 읽는 중이면 undefined, 이 브라우저에서 열 수 없으면 null */
  frame: string | null | undefined
  zones: ZoneDraft[]
  /** 지난번에 쓴 구역을 그대로 보여 주는 중인지 */
  reused: boolean
  onChange: (zones: ZoneDraft[]) => void
  onDrawingChange: (drawing: boolean) => void
}

/** 올릴 영상의 화면에서 구역을 확인하고 고친다. 정한 구역은 이 외출의 분석에만 쓰여 지난 기록은 바뀌지 않는다. */
export default function UploadZones({ frame, zones, reused, onChange, onDrawingChange }: Props) {
  const [editing, setEditing] = useState(false)
  const [picked, setPicked] = useState<string>()
  if (frame === undefined) return <p role="status" className="text-sm text-muted">영상 화면을 불러오는 중…</p>
  const background = frame ?? picked

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-sm font-bold">구역 확인</h2>
        <p className="text-sm text-muted">
          {zones.length === 0
            ? '현관, 소파처럼 머문 시간이 궁금한 곳을 그려 주세요. 그리지 않아도 올릴 수 있어요.'
            : reused
              ? '지난번 구역을 이 영상 화면에 겹쳤어요. 카메라 위치나 방향이 달라졌으면 고쳐 주세요.'
              : '이 영상은 아래 구역으로 분석해요.'}
        </p>
      </div>
      {frame === null && !picked && <p className="text-sm text-muted">이 브라우저에서는 영상 화면을 열 수 없어요. 구역을 그리려면 같은 자리의 사진을 골라 주세요.</p>}
      {editing ? (
        <>
          <ZoneFields background={background} zones={zones} onChange={onChange} onDrawingChange={onDrawingChange} top={frame === null && <FramePicker onPick={setPicked} />} />
          <button type="button" onClick={() => { onDrawingChange(false); setEditing(false) }} className="btn-line w-full">구역 다 그렸어요</button>
        </>
      ) : (
        <>
          {background && <ZoneCanvas background={background} zones={zones} points={[]} />}
          <div className="flex flex-wrap gap-4">
            <button type="button" onClick={() => setEditing(true)} className="btn-small">{zones.length ? '구역 고치기' : '구역 그리기'}</button>
            {zones.length > 0 && <button type="button" onClick={() => { onChange([]); setEditing(true) }} className="btn-small">모두 지우고 새로 그리기</button>}
          </div>
        </>
      )}
    </section>
  )
}
