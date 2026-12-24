import { useState, type FormEvent } from 'react'
import { useAssignTracks, useTracks } from '../../hooks/useTracks'
import type { PetProfile } from '../../types/pet'
import type { Track } from '../../types/track'
import PetTag from '../pets/PetTag'
import { duration } from '../../utils/report'
import { IGNORE, initialChoices, toAssignments } from '../../utils/tracks'
import Loading from '../common/Loading'

interface Props {
  sessionId: number
  /** 외출하는 동안 집에 남아 있던 아이들 */
  pets: PetProfile[]
  onDone: () => void
  onCancel?: () => void
}

function Thumbnail({ url, label }: { url: string | null; label: string }) {
  const [broken, setBroken] = useState(false)
  if (!url || broken) {
    return <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-lilac text-xs text-muted">사진 없음</div>
  }
  return <img src={url} alt={label} onError={() => setBroken(true)} className="h-24 w-24 shrink-0 rounded-2xl object-cover" />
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
      <h2 className="heading">어느 아이인지 알려 주세요</h2>
      <p className="text-sm">집에 남아 있던 아이</p>
      <div className="flex flex-wrap gap-2">{pets.map((p) => <PetTag key={p.petId} pet={p} />)}</div>
      <p className="text-sm text-muted">영상에서 찾은 개체마다 아이를 골라 주세요. {again && '다시 지정하면 점수가 새로 계산돼요.'}</p>
      {tracks.some((t) => !t.thumbnailUrl) && (
        <p className="text-sm text-muted">사진이 없는 개체는 구분하기 어려워요. 처음 보인 시각을 영상에서 확인한 뒤 골라 주세요.</p>
      )}
      {tracks.map((t, i) => (
        <fieldset key={t.trackId} className="card p-4">
          <legend className="heading float-left mb-2 w-full">개체 {i + 1}</legend>
          <div className="clear-both flex gap-3">
            <Thumbnail url={t.thumbnailUrl} label={`개체 ${i + 1} 사진`} />
            <div className="min-w-0 flex-1 space-y-2 text-sm">
              <p>처음 보인 시각: 영상 시작 후 {duration(t.firstSeenSec)}</p>
              <p>보인 시간: {duration(t.visibleSec)}</p>
              <label className="block font-medium text-ink">
                누구인가요
                <select
                  value={choices[t.trackId]}
                  onChange={(e) => {
                    setChoices({ ...choices, [t.trackId]: e.target.value })
                    save.reset()
                  }}
                  className="field mt-2.5"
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
      {'error' in result && <p className="text-sm text-muted">{result.error}</p>}
      {save.error && <p role="alert" className="text-sm text-danger">{save.error.message}</p>}
      <button type="submit" disabled={'error' in result || save.isPending} className="btn w-full">
        {save.isPending ? '저장 중…' : '저장하기'}
      </button>
      {onCancel && (
        <button type="button" onClick={onCancel} className="btn-line w-full">그대로 두기</button>
      )}
    </form>
  )
}

export default function TrackAssign(props: Props) {
  const { data, error } = useTracks(props.sessionId)
  if (error) return <p role="alert" className="text-sm text-danger">{error.message}</p>
  if (!data) return <Loading />
  if (!data.length) {
    return (
      <div className="space-y-2 text-sm">
        <p className="text-muted">영상에서 찾은 개체가 없어요.</p>
        {props.onCancel && <button type="button" onClick={props.onCancel} className="btn-small">돌아가기</button>}
      </div>
    )
  }
  return <AssignForm {...props} tracks={data} />
}
