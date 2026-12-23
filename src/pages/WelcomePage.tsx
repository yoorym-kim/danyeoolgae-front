import { useEffect, useRef, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import Logo from '../components/common/Logo'
import WaitingPets from '../components/common/WaitingPets'
import NicknameForm from '../components/onboarding/NicknameForm'
import PetTag from '../components/pets/PetTag'
import RegisterPet from '../components/pets/RegisterPet'
import { ROUTES } from '../constants'
import { useConfirmedLogout } from '../hooks/useConfirmedLogout'
import { useMe } from '../hooks/useMe'
import { usePets } from '../hooks/usePets'
import type { PetProfile } from '../types/pet'
import Loading from '../components/common/Loading'

type Step = 'pet' | 'name' | 'done'

function PetStep({ pets, onNext }: { pets: PetProfile[]; onNext: () => void }) {
  const [adding, setAdding] = useState(false)
  const [notice, setNotice] = useState('')
  if (!pets.length || adding) {
    return (
      <div className="card p-5">
        <RegisterPet
          key={pets.length}
          onDone={(_, photoSaved) => {
            setAdding(false)
            setNotice(photoSaved ? '' : '사진은 올리지 못했어요. 나중에 우리 아이 관리에서 다시 넣어 주세요.')
          }}
          onCancel={pets.length ? () => setAdding(false) : undefined}
        />
      </div>
    )
  }
  return (
    <div className="card space-y-5 p-5">
      <p className="font-semibold">등록한 아이</p>
      <div className="flex flex-wrap gap-2">{pets.map((p) => <PetTag key={p.petId} pet={p} large />)}</div>
      {notice && <p role="status" className="text-sm text-muted">{notice}</p>}
      <div className="flex flex-col gap-5 sm:flex-row-reverse">
        <button type="button" onClick={onNext} className="btn flex-1">다음</button>
        <button type="button" onClick={() => setAdding(true)} className="btn-line flex-1">아이 더 등록하기</button>
      </div>
    </div>
  )
}

function Done({ nickname, pets }: { nickname: string; pets: PetProfile[] }) {
  return (
    <main className="on-lavender flex min-h-dvh flex-col items-center justify-center gap-6 px-6 py-10 text-center">
      <WaitingPets className="w-full max-w-80 lg:max-w-md" />
      <h1 className="font-display text-4xl lg:text-5xl">환영합니다!</h1>
      <p className="text-lg"><strong className="mark">{nickname}</strong>님, 이제 외출 영상을 올리고 리포트를 받아 보세요.</p>
      <div className="flex flex-wrap justify-center gap-2">{pets.map((p) => <PetTag key={p.petId} pet={p} large />)}</div>
      <Link to={ROUTES.home} replace className="btn w-full max-w-xs">시작하기</Link>
    </main>
  )
}

/** 가입 직후 한 번 거치는 화면: 반려동물 → 닉네임 → 환영 인사 */
export default function WelcomePage() {
  const me = useMe()
  const pets = usePets()
  const logout = useConfirmedLogout()
  const [chosen, setStep] = useState<Step>()
  const title = useRef<HTMLHeadingElement>(null)

  // 단계가 바뀌면 화면 낭독기가 새 제목부터 읽게 한다.
  useEffect(() => {
    if (chosen) title.current?.focus()
  }, [chosen])

  const error = me.error ?? pets.error
  if (error) return <p role="alert" className="p-6 text-danger">{error.message}</p>
  if (!me.data || !pets.data) return <Loading className="p-6" />
  if (chosen === 'done') return <Done nickname={me.data.nickname ?? ''} pets={pets.data} />
  // 이미 마친 사용자가 주소로 들어온 경우
  if (!chosen && me.data.onboarded) return <Navigate to={ROUTES.home} replace />
  const step = chosen ?? 'pet'

  return (
    <main className="mx-auto max-w-md space-y-5 p-6 lg:max-w-lg">
      <div className="flex items-center justify-between">
        <Logo />
        <button type="button" onClick={logout} className="btn-small">로그아웃</button>
      </div>
      <div className="space-y-2">
        <p className="text-sm font-semibold text-muted">{step === 'pet' ? 1 : 2} / 2</p>
        <div aria-hidden="true" className="grid grid-cols-2 gap-2">
          <span className="h-2 bg-grape" />
          <span className={`h-2 ${step === 'name' ? 'bg-grape' : 'bg-lavender'}`} />
        </div>
      </div>
      <h1 ref={title} tabIndex={-1} className="title outline-none">{step === 'pet' ? '반려동물을 소개해 주세요' : '어떻게 불러드릴까요?'}</h1>
      <p className="text-muted">{step === 'pet' ? '한 마리 이상 등록하면 시작할 수 있어요.' : '홈 화면에서 이 이름으로 인사드릴게요.'}</p>
      {step === 'pet' ? (
        <PetStep pets={pets.data} onNext={() => setStep('name')} />
      ) : (
        <div className="card space-y-3 p-5">
          <NicknameForm initial={me.data.nickname ?? ''} submitLabel="완료" onDone={() => setStep('done')} />
        </div>
      )}
      {step === 'name' && <button type="button" onClick={() => setStep('pet')} className="back">‹ 반려동물 입력으로 돌아가기</button>}
    </main>
  )
}
