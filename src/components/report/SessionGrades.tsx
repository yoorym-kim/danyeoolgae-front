import type { PetProfile } from '../../types/pet'
import type { SessionItem } from '../../types/report'
import { petOf } from '../../utils/pet'
import PetTag from '../pets/PetTag'
import GradeBadge from './GradeBadge'

/** 한 마리는 등급 하나, 여러 마리는 아이별 이름과 등급. */
export default function SessionGrades({ session, pets }: { session: SessionItem; pets: PetProfile[] | undefined }) {
  if (session.needsAssignment) {
    return <span className="whitespace-nowrap rounded-full border border-dashed border-mauve bg-white px-3 py-1 text-sm font-semibold">아이 지정 필요</span>
  }
  if (session.petIds.length < 2) return <GradeBadge grade={session.grade} />
  return (
    <span className="flex shrink-0 flex-col items-end gap-1">
      {session.petGrades.map((g) => (
        <span key={g.petId} className="flex items-center gap-2 whitespace-nowrap text-sm">
          <PetTag pet={petOf(pets, g.petId)} />
          <GradeBadge grade={g.grade} />
        </span>
      ))}
    </span>
  )
}
