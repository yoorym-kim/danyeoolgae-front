import { Link } from 'react-router-dom'
import type { PetProfile } from '../../types/pet'
import type { SessionItem } from '../../types/report'
import { petOf } from '../../utils/pet'
import { dateTime, duration } from '../../utils/report'
import { sessionPath } from '../../utils/tracks'
import PetTag from '../pets/PetTag'
import SessionGrades from './SessionGrades'
import StatusText from './StatusText'

interface Props {
  session: SessionItem
  pets: PetProfile[] | undefined
  /** 한 아이만 골라 보는 중이면 그 아이의 리포트로 간다 */
  petId?: number
}

/** 외출 기록 한 줄. 여러 마리의 등급이 나온 기록은 이름표가 등급 옆에 붙는다. */
export default function SessionCard({ session, pets, petId }: Props) {
  const graded = session.petIds.length > 1 && !session.needsAssignment && session.petGrades.length > 0
  return (
    <Link to={sessionPath(session.sessionId, session.petIds.length > 1 ? petId : undefined)} className="card card-link flex items-center justify-between gap-3 px-5 py-4">
      <span className="min-w-0 space-y-1.5">
        {!graded && (
          <span className="flex flex-wrap gap-1.5">
            {session.petIds.map((id) => <PetTag key={id} pet={petOf(pets, id)} />)}
          </span>
        )}
        <span className="block font-medium">{dateTime(session.startedAt)}</span>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {!!session.durationSec && <span className="text-sm font-semibold">{duration(session.durationSec)} 외출</span>}
          <StatusText status={session.status} />
        </span>
      </span>
      <SessionGrades session={session} pets={pets} />
    </Link>
  )
}
