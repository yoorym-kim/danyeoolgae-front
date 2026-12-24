import type { PetFace } from '../../types/pet'
import PetAvatar from './PetAvatar'

/** 아이를 보여 주는 이름표. 어느 화면에서나 둥근 얼굴 아래에 이름을 적어 다른 글자와 구별한다. */
export default function PetTag({ pet, large = false }: { pet: PetFace | undefined; large?: boolean }) {
  if (!pet) return null
  return (
    <span className={`inline-flex shrink-0 flex-col items-center gap-1 align-middle leading-tight font-bold text-ink ${large ? 'w-18 text-sm' : 'w-14 text-xs'}`}>
      <span className="story-ring"><PetAvatar pet={pet} className={`rounded-full ${large ? 'size-15' : 'size-10'}`} /></span>
      <span className="story-name">{pet.name}</span>
    </span>
  )
}
