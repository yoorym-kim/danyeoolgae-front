import type { PetFace } from '../../types/pet'
import PetAvatar from './PetAvatar'

/** 아이 이름은 어느 화면에서나 이 이름표로 보여 다른 글자와 구별한다. */
export default function PetTag({ pet, large = false }: { pet: PetFace | undefined; large?: boolean }) {
  if (!pet) return null
  return (
    <span className={`inline-flex max-w-full items-center rounded-full bg-white/80 inset-ring-1 inset-ring-line align-middle font-bold text-ink ${large ? 'gap-2 py-1 pl-1 pr-4 text-lg' : 'gap-1.5 py-0.5 pl-0.5 pr-2.5 text-sm'}`}>
      <PetAvatar pet={pet} className={`rounded-full ${large ? 'size-9' : 'size-6'}`} />
      <span className="truncate">{pet.name}</span>
    </span>
  )
}
