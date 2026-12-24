import { Link } from 'react-router-dom'
import type { PetProfile } from '../../types/pet'
import type { SessionItem } from '../../types/report'
import { petOf } from '../../utils/pet'
import { dateTime, duration } from '../../utils/report'
import { sessionPath } from '../../utils/tracks'
import PetTag from '../pets/PetTag'
import GradeBadge from './GradeBadge'
import StatusText from './StatusText'

interface Props {
  session: SessionItem
  pets: PetProfile[] | undefined
  /** 한 아이만 골라 보는 중이면 그 아이의 리포트로 간다 */
  petId?: number
}

/** 외출 기록 한 장. 마릿수와 관계없이 위에는 외출 정보, 아래에는 아이마다 한 줄씩 이름과 등급을 둔다. */
export default function SessionCard({ session, pets, petId }: Props) {
  const gradeOf = (id: number) => session.petGrades.find((g) => g.petId === id)?.grade
  return (
    <Link to={sessionPath(session.sessionId, session.petIds.length > 1 ? petId : undefined)} className="card card-link block space-y-3 px-5 py-4">
      <span className="flex items-start justify-between gap-3">
        <span className="min-w-0 space-y-1">
          <span className="block font-semibold">{dateTime(session.startedAt)}</span>
          {!!session.durationSec && <span className="block text-sm text-muted">{duration(session.durationSec)} 외출</span>}
        </span>
        {session.needsAssignment ? <span className="tag shrink-0 bg-ink text-white">아이 지정 필요</span> : <span className="shrink-0"><StatusText status={session.status} /></span>}
      </span>
      <span className="flex flex-col gap-2 border-t border-line pt-3">
        {session.petIds.map((id) => {
          const grade = gradeOf(id)
          return (
            <span key={id} className="flex min-h-7 items-center justify-between gap-3">
              <PetTag pet={petOf(pets, id)} />
              {grade && <GradeBadge grade={grade} />}
            </span>
          )
        })}
      </span>
    </Link>
  )
}
