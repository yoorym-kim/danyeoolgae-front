import type { ReactNode } from 'react'
import { generatePath, Link } from 'react-router-dom'
import { ROUTES } from '../../constants'
import type { PetProfile } from '../../types/pet'
import { petIntro } from '../../utils/pet'
import PetAvatar from './PetAvatar'

/** 여러 마리일 때 홈에서 쓰는 낮은 카드. 얼굴, 이름, 최근 등급만 두고 소개는 넓은 화면에서만 적는다. */
export default function PetMiniCard({ pet, badge }: { pet: PetProfile; badge?: ReactNode }) {
  return (
    <Link to={generatePath(ROUTES.pet, { petId: String(pet.petId) })} className="card card-link flex h-full items-center gap-3 rounded-3xl p-2.5 lg:px-4">
      <span className="story-ring shrink-0"><PetAvatar pet={pet} className="size-14 rounded-full" /></span>
      <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <span className="max-w-full truncate font-display">{pet.name}</span>
        {badge}
        <span className="hidden max-w-full truncate text-[0.8125rem] font-medium text-muted lg:block">{petIntro(pet)}</span>
      </span>
    </Link>
  )
}
