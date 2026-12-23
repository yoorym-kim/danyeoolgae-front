import type { ReactNode } from 'react'
import { generatePath, Link } from 'react-router-dom'
import { ROUTES } from '../../constants'
import type { PetProfile } from '../../types/pet'
import { petFacts } from '../../utils/pet'
import PetAvatar from './PetAvatar'
import PetInsight from './PetInsight'

interface Props {
  pet: PetProfile
  /** 이름 옆 */
  badge?: ReactNode
  footer?: ReactNode
}

/** 프로필 카드. 위에는 사진과 소개, 아래에는 최근 외출에서 본 모습을 둔다. 누르면 상세로 간다. */
export default function PetCard({ pet, badge, footer }: Props) {
  const facts = petFacts(pet)
  return (
    <article className="card flex h-full flex-col">
      <Link to={generatePath(ROUTES.pet, { petId: String(pet.petId) })} className="card-link flex flex-1 flex-col gap-4 p-4 focus-visible:-outline-offset-3">
        <span className="flex items-center gap-4">
          <PetAvatar pet={pet} className="size-24 pixel-clip" />
          <span className="min-w-0 flex-1 space-y-2">
            <span className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xl font-bold break-all">{pet.name}</span>
              {badge}
            </span>
            {facts.length ? (
              <span className="flex flex-wrap gap-1.5">
                {facts.map((f) => <span key={f} className="pixel-clip-sm bg-lavender-soft px-2.5 py-1 text-xs font-medium">{f}</span>)}
              </span>
            ) : (
              <span className="block text-sm text-muted">정보를 더 채워 주세요</span>
            )}
          </span>
        </span>
        <div className="border-t-2 border-dashed border-line pt-3"><PetInsight petId={pet.petId} /></div>
      </Link>
      {footer && <div className="flex gap-4 px-4 pb-4">{footer}</div>}
    </article>
  )
}
