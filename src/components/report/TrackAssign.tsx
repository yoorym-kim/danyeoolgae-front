import { useState, type FormEvent } from 'react'
import { useAssignTracks, useTracks } from '../../hooks/useTracks'
import type { PetSummary } from '../../types/pet'
import type { Track } from '../../types/track'
import { duration } from '../../utils/report'
import { IGNORE, initialChoices, toAssignments } from '../../utils/tracks'

interface Props {
  sessionId: number
  /** 이 외출에 함께한 아이들 */
  pets: PetSummary[]
  onDone: () => void
  onCancel?: () => void
}

function Thumbnail({ url, label }: { url: string | null; label: string }) {
  const [broken, setBroken] = useState(false)
  if (!url || broken) {
    return <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-600">사진 없음</div>
  }
  return <img src={url} alt={label} onError={() => setBroken(true)} className="h-24 w-24 shrink-0 rounded-lg object-cover" />
}

function AssignForm({ sessionId, pets, tracks, onDone, onCancel }: Props & { tracks: Track[] }) {
  const save = useAssignTracks(sessionId)
  const [choices, setChoices] = useState(() => initialChoices(tracks))
  const [again] = useState(() => tracks.some((t) => t.petId !== null))
  const result = toAssignments(tracks, choices)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if ('error' in result) return
    if (again && !window.confirm('다시 지정하면 이 외출의 점수를 새로 계산해요. 저장할까요?')) return
    save.mutate(result.assignments, { onSuccess: onDone })
  }

  return (
    <form onSubmit={submit} className="space-y-4 lg:max-w-lg">
      <h2 className="font-semibold">어느 아이인지 알려 주세요</h2>
      <p className="text-sm text-gray-600">영상에서 찾은 개체마다 아이를 골라 주세요. {again && '다시 지정하면 점수가 새로 계산돼요.'}</p>
      {tracks.some((t) => !t.thumbnailUrl) && (
        <p className="text-sm text-gray-600">사진이 없는 개체는 구분하기 어려워요. 처음 보인 시각을 영상에서 확인한 뒤 골라 주세요.</p>
      )}
      {tracks.map((t, i) => (
        <fieldset key={t.trackId} className="rounded-lg border border-gray-200 p-3">
          <legend className="px-1 text-sm font-semibold">개체 {i + 1}</legend>
          <div className="flex gap-3">
            <Thumbnail url={t.thumbnailUrl} label={`개체 ${i + 1} 사진`} />
            <div className="min-w-0 flex-1 space-y-2 text-sm">
              <p>처음 보인 시각: 영상 시작 후 {duration(t.firstSeenSec)}</p>
              <p>보인 시간: {duration(t.visibleSec)}</p>
              <label className="block font-medium text-gray-700">
                누구인가요
                <select
                  value={choices[t.trackId]}
                  onChange={(e) => {
                    setChoices({ ...choices, [t.trackId]: e.target.value })
                    save.reset()
                  }}
                  className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2"
                >
                  <option value="">선택해 주세요</option>
                  {pets.map((p) => (
                    <option key={p.petId} value={p.petId}>{p.name}</option>
                  ))}
                  <option value={IGNORE}>이 개체는 무시</option>
                </select>
              </label>
            </div>
          </div>
        </fieldset>
      ))}
      {'error' in result && <p className="text-sm text-gray-600">{result.error}</p>}
      {save.error && <p role="alert" className="text-sm text-red-600">{save.error.message}</p>}
      <button type="submit" disabled={'error' in result || save.isPending} className="w-full rounded-lg bg-amber-500 py-2 font-semibold text-white disabled:opacity-50">
        {save.isPending ? '저장 중…' : '저장하기'}
      </button>
      {onCancel && (
        <button type="button" onClick={onCancel} className="w-full rounded-lg border border-gray-300 py-2 text-sm">그대로 두기</button>
      )}
    </form>
  )
}

export default function TrackAssign(props: Props) {
  const { data, error } = useTracks(props.sessionId)
  if (error) return <p role="alert" className="text-sm text-red-600">{error.message}</p>
  if (!data) return <p className="text-gray-500">불러오는 중…</p>
  if (!data.length) {
    return (
      <div className="space-y-2 text-sm">
        <p className="text-gray-600">영상에서 찾은 개체가 없어요.</p>
        {props.onCancel && <button type="button" onClick={props.onCancel} className="rounded-lg border border-gray-300 px-3 py-2">돌아가기</button>}
      </div>
    )
  }
  return <AssignForm {...props} tracks={data} />
}
