import { useEffect, useState } from 'react'
import { useSaveZones } from '../../hooks/useZones'
import type { Point, ZoneDraft } from '../../types/zone'
import { isDoorZone, MAX_NAME, MAX_POINTS, MIN_POINTS, toInput, zoneNameError } from '../../utils/zones'
import TextField from '../common/TextField'
import FramePicker from './FramePicker'
import ZoneCanvas from './ZoneCanvas'

interface Props {
  sceneId: number
  initialZones: ZoneDraft[]
  onDirtyChange: (dirty: boolean) => void
}

const small = 'rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:opacity-50'
const doorHint = '문 구역으로 계산돼요'

export default function ZoneEditor({ sceneId, initialZones, onDirtyChange }: Props) {
  const save = useSaveZones(sceneId)
  const [zones, setZones] = useState(initialZones)
  const [background, setBackground] = useState<string>()
  const [points, setPoints] = useState<Point[]>([])
  const [name, setName] = useState('')
  const [redrawing, setRedrawing] = useState<string>()
  const [dirty, setDirty] = useState(false)

  const unsaved = dirty || points.length > 0
  useEffect(() => {
    onDirtyChange(unsaved)
    if (!unsaved) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unsaved, onDirtyChange])

  const target = zones.find((z) => z.key === redrawing)
  const nameError = target ? '' : zoneNameError(name)
  const canAdd = points.length >= MIN_POINTS && !nameError
  const invalid = zones.some((z) => zoneNameError(z.name))

  const change = (next: ZoneDraft[]) => {
    setZones(next)
    setDirty(true)
    save.reset()
  }

  const stopDrawing = () => {
    setPoints([])
    setName('')
    setRedrawing(undefined)
  }

  const finish = () => {
    if (!canAdd) return
    change(
      target
        ? zones.map((z) => (z.key === target.key ? { ...z, polygon: points, origin: 'MANUAL' } : z))
        : [...zones, { key: crypto.randomUUID(), name: name.trim(), polygon: points, origin: 'MANUAL' }],
    )
    stopDrawing()
  }

  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[3fr_2fr] lg:items-start lg:gap-6">
      <div className="space-y-4">
        <FramePicker onPick={setBackground} />
        <ZoneCanvas
          background={background}
          zones={zones.filter((z) => z.key !== redrawing)}
          points={points}
          onAddPoint={(p) => setPoints((prev) => (prev.length < MAX_POINTS ? [...prev, p] : prev))}
        />

        {background ? (
          <div className="space-y-2">
            <p className="text-sm text-gray-600">
              {target ? `"${target.name}" 다시 그리기: ` : ''}
              화면을 눌러 점 {MIN_POINTS}~{MAX_POINTS}개를 찍어 주세요. 지금 {points.length}개
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setPoints(points.slice(0, -1))} disabled={!points.length} className={small}>마지막 점 취소</button>
              <button type="button" onClick={stopDrawing} disabled={!points.length && !target} className={small}>그리기 취소</button>
            </div>
            {!target && (
              <TextField
                label="구역 이름"
                name="zoneName"
                maxLength={MAX_NAME}
                placeholder="예: 현관"
                value={name}
                onChange={(e) => setName(e.target.value)}
                hint={isDoorZone(name) ? doorHint : '이름에 "현관"이나 "문"이 있으면 문 구역으로 계산돼요.'}
              />
            )}
            <button type="button" onClick={finish} disabled={!canAdd} className="w-full rounded-lg border border-amber-500 py-2 text-sm font-semibold text-amber-600 disabled:opacity-50">
              {target ? '새 모양 적용' : '구역 추가'}
            </button>
          </div>
        ) : (
          <p className="text-sm text-gray-600">새로 그리거나 모양을 바꾸려면 배경을 먼저 골라 주세요.</p>
        )}
      </div>
      <div className="space-y-4">
        <section className="space-y-2">
          <h2 className="font-semibold">구역 {zones.length}개</h2>
          {zones.map((z, i) => (
            <div key={z.key} className="space-y-2 rounded-lg border border-gray-200 p-3">
              <TextField
                label={`${i + 1}번 구역 이름`}
                id={`zone-${z.key}`}
                maxLength={MAX_NAME}
                value={z.name}
                onChange={(e) => change(zones.map((o) => (o.key === z.key ? { ...o, name: e.target.value } : o)))}
                error={zoneNameError(z.name)}
                hint={isDoorZone(z.name) ? doorHint : undefined}
              />
              <div className="flex gap-2">
                <button type="button" onClick={() => { stopDrawing(); setRedrawing(z.key) }} disabled={!background} className={small}>다시 그리기</button>
                <button
                  type="button"
                  onClick={() => {
                    if (z.key === redrawing) stopDrawing()
                    change(zones.filter((o) => o.key !== z.key))
                  }}
                  className={small}
                >
                  삭제
                </button>
              </div>
            </div>
          ))}
        </section>

        {points.length > 0 && <p className="text-sm text-gray-600">그리던 구역을 추가하거나 취소한 뒤 저장해 주세요.</p>}
        {unsaved && points.length === 0 && <p className="text-sm text-gray-600">저장하지 않은 변경이 있어요.</p>}
        {save.error && <p role="alert" className="text-sm text-red-600">{save.error.message}</p>}
        {save.isSuccess && !unsaved && <p role="status" className="text-sm text-gray-600">저장했어요.</p>}
        <button
          type="button"
          onClick={() => save.mutate(zones.map(toInput), { onSuccess: () => setDirty(false) })}
          disabled={!dirty || points.length > 0 || invalid || save.isPending}
          className="w-full rounded-lg bg-amber-500 py-2 font-semibold text-white disabled:opacity-50"
        >
          {save.isPending ? '저장 중…' : '저장하기'}
        </button>
      </div>
    </div>
  )
}
