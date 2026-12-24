import type { ReactNode } from 'react'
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
  /** 넓은 화면에서 아이 옆에 덧붙이는 내용 */
  detail?: (petId: number) => ReactNode
}

/** 외출 기록 한 장. 마릿수와 관계없이 위에는 외출 정보, 아래에는 아이마다 얼굴과 등급을 둔다. */
export default function SessionCard({ session, pets, petId, detail }: Props) {
  const gradeOf = (id: number) => session.petGrades.find((g) => g.petId === id)?.grade
  return (
    <Link to={sessionPath(session.sessionId, session.petIds.length > 1 ? petId : undefined)} className={`card card-link flex flex-col gap-3 px-5 py-4 ${detail && session.petGrades.length ? 'flex-1' : ''}`}>
      <span className="flex items-start justify-between gap-3">
        <span className="min-w-0 space-y-1">
          <span className="block font-semibold">{dateTime(session.startedAt)}</span>
          {!!session.durationSec && <span className="block text-sm text-muted">{duration(session.durationSec)} 외출</span>}
        </span>
        {session.needsAssignment ? <span className="tag shrink-0 bg-ink text-white">아이 지정 필요</span> : <span className="shrink-0"><StatusText status={session.status} /></span>}
      </span>
      <span className={`flex flex-wrap gap-x-5 gap-y-3 border-t border-line pt-3 ${detail ? 'lg:flex-1 lg:flex-col lg:flex-nowrap lg:justify-around' : ''}`}>
        {session.petIds.map((id) => {
          const grade = gradeOf(id)
          return (
            <span key={id} className="flex items-center gap-5">
              <span className={`flex items-center ${detail ? 'flex-col gap-1.5' : 'gap-2'}`}>
                <PetTag pet={petOf(pets, id)} />
                {grade && <GradeBadge grade={grade} />}
              </span>
              {grade && detail && <span className="hidden min-w-0 flex-1 lg:block">{detail(id)}</span>}
            </span>
          )
        })}
      </span>
    </Link>
  )
}
