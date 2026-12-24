import { useState, type ReactNode } from 'react'
import type { Point, ZoneDraft } from '../../types/zone'
import { isDoorZone, MAX_NAME, MAX_POINTS, MIN_POINTS, zoneNameError } from '../../utils/zones'
import Icon from '../common/Icon'
import TextField from '../common/TextField'
import ZoneCanvas from './ZoneCanvas'

interface Props {
  background?: string
  zones: ZoneDraft[]
  onChange: (zones: ZoneDraft[]) => void
  /** 점을 찍는 중인지. 그리는 동안에는 저장을 막는다 */
  onDrawingChange: (drawing: boolean) => void
  /** 넓은 화면에서 그림과 목록을 양옆으로 둔다 */
  wide?: boolean
  /** 그림 위 */
  top?: ReactNode
  /** 목록 아래 */
  children?: ReactNode
}

const small = 'btn-small'
const doorHint = '문 구역으로 계산돼요'

/** 배경 위에 구역을 그리고 이름을 붙인다. 다른 폼 안에서도 쓰도록 form을 쓰지 않는다. */
export default function ZoneFields({ background, zones, onChange, onDrawingChange, wide = false, top, children }: Props) {
  const [points, setPointsState] = useState<Point[]>([])
  const [name, setName] = useState('')
  const [redrawing, setRedrawing] = useState<string>()

  const target = zones.find((z) => z.key === redrawing)
  const canAdd = points.length >= MIN_POINTS && (!!target || !zoneNameError(name))

  const setPoints = (next: Point[]) => {
    setPointsState(next)
    onDrawingChange(next.length > 0)
  }
  const stopDrawing = () => {
    setPoints([])
    setName('')
    setRedrawing(undefined)
  }
  const finish = () => {
    if (!canAdd) return
    onChange(
      target
        ? zones.map((z) => (z.key === target.key ? { ...z, polygon: points, origin: 'MANUAL' } : z))
        : [...zones, { key: crypto.randomUUID(), name: name.trim(), polygon: points, origin: 'MANUAL' }],
    )
    stopDrawing()
  }

  return (
    <div className={`flex flex-col gap-7 ${wide ? 'lg:grid lg:grid-cols-[3fr_2fr] lg:items-start lg:gap-6' : ''}`}>
      <div className="space-y-4">
        {top}
        <ZoneCanvas
          background={background}
          zones={zones.filter((z) => z.key !== redrawing)}
          points={points}
          onAddPoint={(p) => points.length < MAX_POINTS && setPoints([...points, p])}
          toolbar={background && (
            <div className="flex justify-end gap-1 bg-ink px-1.5">
              <button type="button" onClick={() => setPoints(points.slice(0, -1))} disabled={!points.length} className="btn-tool"><Icon name="undo" className="size-4.5" />마지막 점 취소</button>
              <button type="button" onClick={stopDrawing} disabled={!points.length && !target} className="btn-tool"><Icon name="close" className="size-4.5" />그리기 취소</button>
            </div>
          )}
        />

        {background ? (
          <div className="space-y-2">
            <p className="text-sm text-muted">
              {target ? `"${target.name}" 다시 그리기: ` : ''}
              화면을 눌러 점 {MIN_POINTS}~{MAX_POINTS}개를 찍어 주세요.
            </p>
            {!target && (
              <TextField
                label="구역 이름"
                name="zoneName"
                maxLength={MAX_NAME}
                placeholder="예: 현관"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter') return
                  e.preventDefault()
                  if (!e.nativeEvent.isComposing) finish()
                }}
                hint={isDoorZone(name) ? doorHint : '이름에 "현관"이나 "문"이 있으면 문 구역으로 계산돼요.'}
              />
            )}
            <button type="button" onClick={finish} disabled={!canAdd} className="btn-soft w-full">
              {target ? '새 모양 적용' : '구역 추가'}
            </button>
          </div>
        ) : (
          <p className="text-sm text-muted">새로 그리거나 모양을 바꾸려면 배경을 먼저 골라 주세요.</p>
        )}
      </div>
      <div className="space-y-4">
        <section className="space-y-2">
          <h2 className="heading">구역 {zones.length}개</h2>
          {zones.map((z, i) => (
            <div key={z.key} className="card space-y-3 p-4">
              <TextField
                label={`${i + 1}번 구역 이름`}
                id={`zone-${z.key}`}
                maxLength={MAX_NAME}
                value={z.name}
                onChange={(e) => onChange(zones.map((o) => (o.key === z.key ? { ...o, name: e.target.value } : o)))}
                onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                error={zoneNameError(z.name)}
                hint={isDoorZone(z.name) ? doorHint : undefined}
              />
              <div className="flex flex-wrap gap-4">
                <button type="button" onClick={() => { stopDrawing(); setRedrawing(z.key) }} disabled={!background} className={small}>다시 그리기</button>
                <button
                  type="button"
                  onClick={() => {
                    if (z.key === redrawing) stopDrawing()
                    onChange(zones.filter((o) => o.key !== z.key))
                  }}
                  className={small}
                >
                  삭제
                </button>
              </div>
            </div>
          ))}
        </section>
        {points.length > 0 && <p className="text-sm text-muted">그리던 구역을 추가하거나 취소해 주세요.</p>}
        {children}
      </div>
    </div>
  )
}
