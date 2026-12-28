import { useState, type FormEvent } from 'react'
import { useAssignTracks, useTracks } from '../../hooks/useTracks'
import type { PetProfile } from '../../types/pet'
import type { Track } from '../../types/track'
import PetTag from '../pets/PetTag'
import { duration } from '../../utils/report'
import { initialChoices, splitTracks, toAssignments } from '../../utils/tracks'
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
  const nameOf = (id: number | undefined) => pets.find((p) => p.petId === id)?.name
  const picked = Object.keys(choices).length

  const toggle = (trackId: number) => {
    const { [trackId]: now, ...rest } = choices
    setChoices(now === petId ? rest : { ...choices, [trackId]: petId })
    save.reset()
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (again && !window.confirm('다시 지정하면 이 외출의 점수를 새로 계산해요. 저장할까요?')) return
    save.mutate(toAssignments(tracks, choices), { onSuccess: onDone })
  }

  const grid = (list: Track[], from: number) => (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {list.map((t, i) => {
        const name = nameOf(choices[t.trackId])
        return (
          <button
            key={t.trackId}
            type="button"
            aria-pressed={name !== undefined}
            aria-label={`개체 ${from + i + 1}, ${duration(t.visibleSec)} 보임${name ? `, ${name}` : ''}`}
            onClick={() => toggle(t.trackId)}
            className={`card relative p-1.5 text-center text-xs ${name ? 'outline-3 outline-violet-deep' : ''}`}
          >
            <Thumbnail url={t.thumbnailUrl} />
            {name && <span className="absolute top-2.5 left-2.5 max-w-[80%] truncate rounded-full bg-violet-deep px-2 py-0.5 font-bold text-white">{name}</span>}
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
      <p className="text-sm text-muted">아이를 고른 다음 그 아이의 사진을 모두 눌러 주세요. 화면에서 사라졌다가 다시 나타나면 같은 아이도 사진이 여러 장이에요.</p>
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
        {picked ? `${picked}장을 골랐어요.` : '한 장 이상 골라 주세요.'}
        {picked > 0 && picked < tracks.length && ` 고르지 않은 ${tracks.length - picked}장은 빼고 계산해요.`}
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
