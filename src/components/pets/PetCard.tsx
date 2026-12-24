import type { ReactNode } from 'react'
import { generatePath, Link } from 'react-router-dom'
import { ROUTES } from '../../constants'
import type { PetProfile } from '../../types/pet'
import { petIntro } from '../../utils/pet'
import PetAvatar from './PetAvatar'
import PetInsight from './PetInsight'

interface Props {
  pet: PetProfile
  /** 이름 옆 */
  badge?: ReactNode
  /** 최근 외출에서 본 모습을 한 줄만 적는다 */
  brief?: boolean
  footer?: ReactNode
}

/** 프로필 카드. 위에는 사진, 아래에는 소개와 최근 외출에서 본 모습을 둔다. 누르면 상세로 간다. */
export default function PetCard({ pet, badge, brief, footer }: Props) {
  return (
    <article className="card flex h-full flex-col">
      <Link to={generatePath(ROUTES.pet, { petId: String(pet.petId) })} className="card-link flex flex-1 flex-col gap-3 rounded-[1.75rem] p-2">
        <PetAvatar pet={pet} className={`aspect-5/4 max-h-60 w-full rounded-[1.35rem] pt-1 ${brief ? 'lg:aspect-auto lg:max-h-none lg:min-h-0 lg:grow lg:basis-44' : ''}`} />
        <div className="space-y-1.5 px-2 pb-2">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <span className="font-display text-lg break-all">{pet.name}</span>
            {badge}
          </div>
          <p className="text-[0.8125rem] font-medium text-muted">{petIntro(pet) || '정보를 더 채워 주세요'}</p>
          <PetInsight petId={pet.petId} brief={brief} />
        </div>
      </Link>
      {footer && <div className="flex gap-3 px-4 pb-4">{footer}</div>}
    </article>
  )
}
