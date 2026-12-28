import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Character from '../components/common/Character'
import Icon from '../components/common/Icon'
import Loading from '../components/common/Loading'
import Modal from '../components/common/Modal'
import NicknameForm from '../components/onboarding/NicknameForm'
import WelcomeLayout from '../components/onboarding/WelcomeLayout'
import PetAvatar from '../components/pets/PetAvatar'
import PetForm from '../components/pets/PetForm'
import PetTag from '../components/pets/PetTag'
import { ROUTES } from '../constants'
import { useMe } from '../hooks/useMe'
import { useOnboarding, type PetDraft } from '../hooks/useOnboarding'
import { usePets } from '../hooks/usePets'
import type { PetFace, PetProfile } from '../types/pet'
import { EMPTY_PET, familyGreeting, petIntro, petValues, toPetForm } from '../utils/pet'

/** 화면마다 방문 기록을 남겨 뒤로 가기가 앞 단계로 간다. */
type Step = { step: 'pet'; edit?: string } | { step: 'list' | 'name' | 'done' }

const face = (d: PetDraft): PetFace => ({ name: d.form.name, species: d.form.species, breed: d.form.breed, photoUrl: d.photoUrl })
const fromServer = (p: PetProfile): PetDraft => ({ key: String(p.petId), form: toPetForm(p), photo: undefined, photoUrl: p.photoUrl, petId: p.petId })

function DraftCard({ draft, onEdit, onRemove }: { draft: PetDraft; onEdit: () => void; onRemove: () => void }) {
  return (
    <article className="card overflow-hidden">
      <PetAvatar pet={face(draft)} className="aspect-square w-full" />
      <div className="space-y-1 px-3 py-4">
        <h2 className="text-lg font-bold break-all">{draft.form.name}</h2>
        <p className="text-sm text-muted">{petIntro(petValues(draft.form)) || (draft.form.species === 'CAT' ? '고양이' : '강아지')}</p>
      </div>
      <div className="flex gap-3 px-3 pb-4">
        <button type="button" onClick={onEdit} className="btn-small flex-1 px-2 whitespace-nowrap"><Icon name="edit" className="mr-1.5 hidden size-5 sm:block" />수정<span className="sr-only">: {draft.form.name}</span></button>
        <button type="button" onClick={onRemove} className="btn-small flex-1 px-2 whitespace-nowrap text-danger"><Icon name="trash" className="mr-1.5 hidden size-5 sm:block" />삭제<span className="sr-only">: {draft.form.name}</span></button>
      </div>
    </article>
  )
}

/** 입력은 이 안에만 두고 마지막에 한 번에 저장한다. 중간에 나가면 처음부터 다시 한다. */
function Welcome({ nickname, saved, onboarded }: { nickname: string; saved: PetProfile[]; onboarded: boolean }) {
  // 이미 마친 사용자가 주소로 들어온 경우. 이 화면에서 마치면 환영 인사까지 보여 준다.
  const [already] = useState(onboarded)
  const navigate = useNavigate()
  const state = useLocation().state as Step | null
  const [drafts, setDrafts] = useState(() => saved.map(fromServer))
  const [removing, setRemoving] = useState<PetDraft>()
  const save = useOnboarding()
  const title = useRef<HTMLHeadingElement>(null)
  const urls = useRef<string[]>([])
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), [])

  // 새로고침하면 방문 기록만 남고 입력은 사라지므로 처음 단계로 돌린다.
  const first: Step = drafts.length ? { step: 'list' } : { step: 'pet' }
  const now: Step = !state?.step || (!drafts.length && state.step !== 'pet') || (state.step === 'done' && !save.isSuccess) ? first : state
  const go = (next: Step, replace = false) => navigate(ROUTES.welcome, { state: next, replace })

  const edit = now.step === 'pet' ? now.edit : undefined
  // 단계가 바뀌면 화면 낭독기가 새 제목부터 읽게 한다.
  const moved = useRef(false)
  useEffect(() => {
    if (moved.current) title.current?.focus()
    moved.current = true
  }, [now.step, edit])

  if (already) return <Navigate to={ROUTES.home} replace />

  if (now.step === 'done') {
    return (
      <WelcomeLayout plain title="환영합니다!" titleRef={title}>
        <div className="flex grow flex-col items-center justify-center gap-7 py-6 text-center">
          <div aria-hidden="true" className="flex items-end justify-center gap-4 lg:hidden"><Character name="wave" className="w-36" /><Character name="cat" className="w-24" /></div>
          <p className="font-display text-2xl leading-relaxed lg:text-3xl lg:leading-relaxed"><span className="text-violet-deep">{nickname}</span>님,<br />만나서 반가워요!</p>
          <p className="text-lg">이제 외출 영상을 올리고 리포트를 받아 보세요.</p>
          <div className="flex flex-wrap justify-center gap-2">{drafts.map((d) => <PetTag key={d.key} pet={face(d)} large />)}</div>
          {!save.data?.photosSaved && <p role="status" className="text-sm text-muted">사진 일부는 올리지 못했어요. 반려동물 프로필에서 다시 넣어 주세요.</p>}
        </div>
        <Link to={ROUTES.home} replace className="btn w-full">시작하기</Link>
      </WelcomeLayout>
    )
  }

  if (now.step === 'pet') {
    const editing = drafts.find((d) => d.key === edit)
    return (
      <WelcomeLayout
        step={1}
        title={editing ? `${editing.form.name} 정보 수정` : '반려동물을 소개해 주세요'}
        titleRef={title}
        lead={!editing && drafts.length > 0 && <div aria-label="지금까지 입력한 아이" className="flex flex-wrap gap-2 lg:justify-center">{drafts.map((d) => <PetTag key={d.key} pet={face(d)} />)}</div>}
      >
        <PetForm
          key={edit ?? drafts.length}
          initial={editing?.form ?? EMPTY_PET}
          photoUrl={editing?.photoUrl}
          registered={editing?.petId !== undefined}
          submitLabel={editing ? '저장하기' : '다음'}
          onCancel={drafts.length ? () => navigate(-1) : undefined}
          onSubmit={(values, photo, species) => {
            let photoUrl = photo === undefined ? editing?.photoUrl : null
            if (photo) urls.current.push((photoUrl = URL.createObjectURL(photo)))
            const next: PetDraft = {
              ...editing,
              key: editing?.key ?? crypto.randomUUID(),
              form: toPetForm({ ...values, species }),
              // 아직 저장하지 않은 아이는 지울 사진도 없다.
              photo: photo === undefined ? editing?.photo : (photo ?? (editing?.petId ? null : undefined)),
              photoUrl,
            }
            setDrafts(editing ? drafts.map((d) => (d.key === editing.key ? next : d)) : [...drafts, next])
            go({ step: 'list' }, true)
          }}
        />
      </WelcomeLayout>
    )
  }

  if (now.step === 'name') {
    return (
      <WelcomeLayout plain step={2} title="어떻게 불러드릴까요?" titleRef={title} lead="홈 화면에서 이 이름으로 인사드릴게요.">
          <NicknameForm
            spread
            initial={nickname}
            submitLabel="완료"
            isPending={save.isPending}
            error={save.error?.message}
            onSubmit={(name) =>
              save.mutate(
                {
                  drafts,
                  removed: saved.filter((p) => !drafts.some((d) => d.petId === p.petId)),
                  nickname: name,
                  onSaved: (key, petId) => setDrafts((prev) => prev.map((d) => (d.key === key ? { ...d, petId } : d))),
                },
                { onSuccess: () => go({ step: 'done' }, true) },
              )
            }
          />
        <div className="mt-3 text-center"><button type="button" onClick={() => go({ step: 'list' }, true)} disabled={save.isPending} className="back"><Icon name="left" className="size-5" />반려동물 입력으로 돌아가기</button></div>
      </WelcomeLayout>
    )
  }

  return (
    <WelcomeLayout step={1} title="함께 사는 아이들" titleRef={title} lead={familyGreeting(drafts.map((d) => d.form))}>
      <ul className="grid grid-cols-2 gap-5">
        {drafts.map((d) => <li key={d.key}><DraftCard draft={d} onEdit={() => go({ step: 'pet', edit: d.key })} onRemove={() => setRemoving(d)} /></li>)}
      </ul>
      <div className="mt-7 flex flex-row-reverse gap-5">
        <button type="button" onClick={() => go({ step: 'name' })} className="btn flex-1">다음</button>
        <button type="button" onClick={() => go({ step: 'pet' })} className="btn-line flex-1 px-3">아이 더 등록하기</button>
      </div>
      {removing && (
        <Modal title="이 아이를 지울까요?" onClose={() => setRemoving(undefined)}>
          <PetTag pet={face(removing)} large />
          <div className="flex gap-4">
            <button type="button" onClick={() => setRemoving(undefined)} className="btn-line flex-1">취소</button>
            <button type="button" onClick={() => { setDrafts(drafts.filter((d) => d !== removing)); setRemoving(undefined) }} className="btn-danger flex-1">삭제하기</button>
          </div>
        </Modal>
      )}
    </WelcomeLayout>
  )
}

/** 가입 직후 한 번 거치는 화면: 반려동물 → 닉네임 → 환영 인사 */
export default function WelcomePage() {
  const me = useMe()
  const pets = usePets()
  if (me.data && pets.data) return <Welcome nickname={me.data.nickname ?? ''} saved={pets.data} onboarded={me.data.onboarded} />
  const error = me.error ?? pets.error
  return error ? <p role="alert" className="p-6 text-danger">{error.message}</p> : <Loading className="p-6" />
}
