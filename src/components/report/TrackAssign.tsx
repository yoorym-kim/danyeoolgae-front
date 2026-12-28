import { useMemo, useState, type FormEvent } from 'react'
import { useAssignTracks, useTrackHints, useTracks } from '../../hooks/useTracks'
import type { PetProfile } from '../../types/pet'
import type { Track } from '../../types/track'
import PetTag from '../pets/PetTag'
import { duration } from '../../utils/report'
import { fillRest, initialChoices, splitTracks, toAssignments } from '../../utils/tracks'
import Loading from '../common/Loading'

interface Props {
  sessionId: number
  /** 외출하는 동안 집에 남아 있던 아이들 */
  pets: PetProfile[]
  onDone: () => void
  onCancel?: () => void
}

function Thumbnail({ url }: { url: string | null }) {
  const [broken, setBroken] = useState(false)
  if (!url || broken) {
    return <span className="flex aspect-square w-full items-center justify-center rounded-xl bg-lilac text-xs text-muted">사진 없음</span>
  }
  return <img src={url} alt="" loading="lazy" onError={() => setBroken(true)} className="aspect-square w-full rounded-xl object-cover" />
}

function AssignForm({ sessionId, pets, tracks, onDone, onCancel }: Props & { tracks: Track[] }) {
  const save = useAssignTracks(sessionId)
  const [choices, setChoices] = useState(() => initialChoices(tracks))
  const [again] = useState(() => tracks.some((t) => t.petId !== null))
  const [petId, setPetId] = useState(pets[0]?.petId)
  const [showBrief, setShowBrief] = useState(false)
  const { main, brief } = splitTracks(tracks)
  const hints = useTrackHints(sessionId, tracks).data
  const auto = useMemo(
    () => (hints ? fillRest(tracks, choices, pets.map((p) => p.petId), hints.coats, hints.events) : {}),
    [tracks, choices, pets, hints],
  )
  const all = { ...auto, ...choices }
  const nameOf = (id: number | null | undefined) => pets.find((p) => p.petId === id)?.name
  const chosen = tracks.filter((t) => all[t.trackId] != null)
  const picked = chosen.length
  const seconds = (list: Track[]) => list.reduce((sum, t) => sum + t.visibleSec, 0)
  const covered = Math.round((seconds(chosen) / Math.max(1, seconds(tracks))) * 100)
  const waiting = pets.filter((p) => !Object.values(choices).includes(p.petId))

  const toggle = (trackId: number) => {
    // 자동으로 넣은 것을 취소하면 다시 자동으로 들어가지 않게 뺀 것으로 남긴다.
    setChoices({ ...choices, [trackId]: all[trackId] === petId ? null : petId })
    save.reset()
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (again && !window.confirm('다시 지정하면 이 외출의 점수를 새로 계산해요. 저장할까요?')) return
    save.mutate(toAssignments(tracks, all), { onSuccess: onDone })
  }

  const grid = (list: Track[], from: number) => (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {list.map((t, i) => {
        const name = nameOf(all[t.trackId])
        const guessed = !!name && choices[t.trackId] === undefined
        return (
          <button
            key={t.trackId}
            type="button"
            aria-pressed={name !== undefined}
            aria-label={`개체 ${from + i + 1}, ${duration(t.visibleSec)} 보임${name ? `, ${name}${guessed ? ' 자동' : ''}` : ''}`}
            onClick={() => toggle(t.trackId)}
            className={`card relative p-1.5 text-center text-xs ${guessed ? 'outline-2 outline-violet outline-dashed' : name ? 'outline-3 outline-violet-deep' : ''}`}
          >
            <Thumbnail url={t.thumbnailUrl} />
            {name && <span className={`absolute top-2.5 left-2.5 max-w-[85%] truncate rounded-full px-2 py-0.5 font-bold ${guessed ? 'bg-white text-violet-deep' : 'bg-violet-deep text-white'}`}>{name}{guessed && ' 자동'}</span>}
            <span className="mt-1 block font-medium text-ink">{duration(t.visibleSec)} 보임</span>
            <span className="block text-muted">{duration(t.firstSeenSec)}부터</span>
          </button>
        )
      })}
    </div>
  )

  return (
    <form onSubmit={submit} className="space-y-4 lg:max-w-lg">
      <h2 className="heading">어느 아이인지 알려 주세요</h2>
      <p className="text-sm text-muted">아이를 고르고 그 아이의 사진을 한 장씩만 눌러 주세요. 나머지는 털색과 함께 보인 시간을 보고 자동으로 나눠요. 잘못 나눈 사진은 맞는 아이를 고른 뒤 다시 누르면 바뀌어요.</p>
      <div role="group" aria-label="지정할 아이" className="sticky top-2 z-10 flex flex-wrap gap-2 rounded-3xl border border-line bg-white p-3 shadow-sm">
        {pets.map((p) => (
          <button
            key={p.petId}
            type="button"
            aria-pressed={p.petId === petId}
            onClick={() => setPetId(p.petId)}
            className={`rounded-2xl p-1.5 ${p.petId === petId ? 'bg-lilac outline-2 outline-violet-deep' : ''}`}
          >
            <PetTag pet={p} />
          </button>
        ))}
      </div>
      {grid(main, 0)}
      {brief.length > 0 && (
        <div className="space-y-3">
          <button type="button" aria-expanded={showBrief} onClick={() => setShowBrief(!showBrief)} className="btn-small">
            잠깐 보인 사진 {brief.length}장 {showBrief ? '접기' : '더 보기'}
          </button>
          {showBrief && grid(brief, main.length)}
        </div>
      )}
      <p className="text-sm text-muted">
        {waiting.length > 0
          ? `${waiting.map((p) => p.name).join(', ')} 사진을 한 장 이상 골라 주세요.`
          : `${tracks.length}장 중 ${picked}장을 나눴어요. 아이들이 보인 시간의 ${covered}%예요.`}
        {picked > 0 && picked < tracks.length && ` 나누지 않은 ${tracks.length - picked}장은 빼고 계산해요.`}
        {again && ' 다시 지정하면 점수가 새로 계산돼요.'}
      </p>
      {save.error && <p role="alert" className="text-sm text-danger">{save.error.message}</p>}
      <button type="submit" disabled={!picked || save.isPending} className="btn w-full">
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
