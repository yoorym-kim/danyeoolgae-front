import type { ReactNode } from 'react'
import { generatePath, Link } from 'react-router-dom'
import { ROUTES } from '../../constants'
import type { PetProfile } from '../../types/pet'
import { petIntro } from '../../utils/pet'
import PetAvatar from './PetAvatar'

/** 사진이 크게 보이는 프로필 카드. 카드를 누르면 상세로 간다. */
export default function PetCard({ pet, children, footer }: { pet: PetProfile; children?: ReactNode; footer?: ReactNode }) {
  return (
    <article className="card flex h-full flex-col overflow-hidden">
      <Link to={generatePath(ROUTES.pet, { petId: String(pet.petId) })} className="card-link flex flex-1 flex-col focus-visible:-outline-offset-3">
        <PetAvatar pet={pet} className="aspect-square w-full" />
        <span className="block space-y-1 p-4">
          <span className="block font-display text-2xl break-all">{pet.name}</span>
          <span className="block text-sm text-muted">{petIntro(pet) || '정보를 더 채워 주세요'}</span>
          {children}
        </span>
      </Link>
      {footer && <div className="flex gap-2 px-4 pb-4">{footer}</div>}
    </article>
  )
}
