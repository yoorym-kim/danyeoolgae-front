import { useRef, useState, type ReactNode } from 'react'
import type { Point, ZoneDraft } from '../../types/zone'
import { addFound, isDoorZone, MAX_NAME, MAX_POINTS, MIN_POINTS, zoneNameError } from '../../utils/zones'
import Icon from '../common/Icon'
import TextField from '../common/TextField'
import FindZones from './FindZones'
import ZoneCanvas from './ZoneCanvas'

interface Props {
  /** 구역을 자동으로 찾을 장면. 없으면 단추를 보이지 않는다 */
  sceneId?: number
  background?: string
  onBroken?: () => void
  zones: ZoneDraft[]
  onChange: (zones: ZoneDraft[]) => void
  /** 구역을 그리거나 고치는 중인지. 그동안에는 저장을 막는다 */
  onDrawingChange: (drawing: boolean) => void
  /** 넓은 화면에서 그림과 목록을 양옆으로 둔다 */
  wide?: boolean
  /** 그림 위 */
  top?: ReactNode
  /** 목록 아래 */
  children?: ReactNode
}

const doorHint = '문 구역으로 계산돼요'

/** 배경 위에 구역을 그리고 이름을 붙인다. 점을 다 찍어 닫은 다음 이름을 정한다. 다른 폼 안에서도 쓰도록 form을 쓰지 않는다. */
export default function ZoneFields({ sceneId, background, onBroken, zones, onChange, onDrawingChange, wide = false, top, children }: Props) {
  const [points, setPoints] = useState<Point[]>([])
  const [closed, setClosed] = useState(false)
  const [name, setName] = useState('')
  const [editing, setEditing] = useState<string>()
  const board = useRef<HTMLDivElement>(null)

  const target = zones.find((z) => z.key === editing)
  const canApply = closed && !zoneNameError(name)

  const draw = (next: Point[]) => {
    setPoints(next)
    onDrawingChange(next.length > 0 || !!target)
  }
  const stop = () => {
    setPoints([])
    setClosed(false)
    setName('')
    setEditing(undefined)
    onDrawingChange(false)
  }
  const edit = (z: ZoneDraft) => {
    setEditing(z.key)
    setPoints(z.polygon)
    setClosed(true)
    setName(z.name)
    onDrawingChange(true)
    board.current?.scrollIntoView({ block: 'start' })
  }
  const apply = () => {
    if (!canApply) return
    const drawn = { name: name.trim(), polygon: points }
    onChange(
      target
        ? zones.map((z) => (z.key === target.key ? { ...z, ...drawn, origin: z.polygon === points ? z.origin : 'MANUAL' } : z))
        : [...zones, { key: crypto.randomUUID(), ...drawn, origin: 'MANUAL' }],
    )
    stop()
  }

  return (
    <div className={`flex flex-col gap-7 ${wide ? 'lg:grid lg:grid-cols-[3fr_2fr] lg:items-start lg:gap-6' : ''}`}>
      <div ref={board} className="scroll-mt-4 space-y-4">
        {top}
        {/* 고치는 동안에도 다른 구역의 번호가 바뀌지 않게 자리를 남긴다. */}
        <ZoneCanvas
          background={background}
          onBroken={onBroken}
          zones={zones}
          hidden={editing}
          points={points}
          closed={closed}
          onAddPoint={closed ? undefined : (p) => points.length < MAX_POINTS && draw([...points, p])}
          toolbar={background && (
            <div className="flex items-center bg-ink px-1 sm:gap-1 sm:px-1.5">
              {closed ? (
                <button type="button" onClick={() => { setClosed(false); draw([]) }} className="btn-tool"><Icon name="edit" className="size-4.5" />다시 그리기</button>
              ) : (
                <>
                  <button type="button" onClick={() => draw(points.slice(0, -1))} disabled={!points.length} className="btn-tool max-sm:px-2"><Icon name="undo" className="size-4.5 max-sm:hidden" />마지막 점 취소</button>
                  <button type="button" onClick={stop} disabled={!points.length && !target} className="btn-tool max-sm:px-2"><Icon name="close" className="size-4.5 max-sm:hidden" />그리기 취소</button>
                  <button type="button" onClick={() => setClosed(true)} disabled={points.length < MIN_POINTS} className="btn-tool ml-auto max-sm:px-2"><Icon name="check" className="size-4.5 max-sm:hidden" />구역 선택 완료</button>
                </>
              )}
            </div>
          )}
        />

        {closed ? (
          <div className="card space-y-4 p-5">
            <h2 className="heading">{target ? '구역 수정' : '새 구역'}</h2>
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
                if (!e.nativeEvent.isComposing) apply()
              }}
              hint={isDoorZone(name) ? doorHint : '이름에 "현관"이나 "문"이 있으면 문 구역으로 계산돼요.'}
            />
            <div className="flex gap-4">
              <button type="button" onClick={stop} className="btn-line flex-1">취소</button>
              <button type="button" onClick={apply} disabled={!canApply} className="btn flex-1">{target ? '수정 완료' : '구역 추가'}</button>
            </div>
          </div>
        ) : background ? (
          <p className="text-sm text-muted">
            {target ? `${target.name} 구역을 다시 그려요. ` : ''}화면을 눌러 점 {MIN_POINTS}~{MAX_POINTS}개를 찍은 뒤 ‘구역 선택 완료’를 눌러 주세요.
          </p>
        ) : (
          <p className="text-sm text-muted">새 구역을 그리려면 배경을 먼저 골라 주세요.</p>
        )}
        {sceneId !== undefined && background && (
          <FindZones
            key={background}
            sceneId={sceneId}
            background={background}
            onFound={(found) => {
              const next = addFound(zones, found)
              if (next.length > zones.length) onChange(next)
              return next.length - zones.length
            }}
          />
        )}
      </div>
      <div className="space-y-4">
        <section className="space-y-3">
          <h2 className="heading">구역 {zones.length}개</h2>
          <ul className="space-y-3">
            {zones.map((z, i) => (
              <li key={z.key} className="card flex flex-wrap items-center gap-x-3 gap-y-2 py-3 pr-3 pl-5">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold break-all">{i + 1}. {z.name}</span>
                  {isDoorZone(z.name) && <span className="block text-xs text-muted">{doorHint}</span>}
                </span>
                <span className="flex gap-2">
                  <button type="button" onClick={() => edit(z)} disabled={z.key === editing} aria-label={`${z.name} 수정`} className="btn-small">수정</button>
                  <button
                    type="button"
                    aria-label={`${z.name} 삭제`}
                    onClick={() => {
                      if (z.key === editing) stop()
                      onChange(zones.filter((o) => o.key !== z.key))
                    }}
                    className="btn-small"
                  >
                    삭제
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </section>
        {(points.length > 0 || target) && <p className="text-sm text-muted">그리던 구역을 마치거나 취소해 주세요.</p>}
        {children}
      </div>
    </div>
  )
}
