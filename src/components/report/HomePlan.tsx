import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePets } from '../../hooks/usePets'
import { useReport, useSessions } from '../../hooks/useSession'
import type { PetProfile } from '../../types/pet'
import { latestGrade } from '../../utils/layout'
import { dateTime } from '../../utils/report'
import { sessionPath } from '../../utils/tracks'
import Icon from '../common/Icon'
import Loading from '../common/Loading'
import PetTag from '../pets/PetTag'
import Steps from './Steps'

/** 그 아이의 가장 최근 리포트에 있는 제안. 표시한 것은 리포트 화면과 이어진다. */
function Plan({ petId, last }: { petId: number; last: NonNullable<ReturnType<typeof latestGrade>> }) {
  const asked = last.several ? petId : undefined
  const { data, error } = useReport(last.sessionId, true, asked)
  if (error) return <p role="alert" className="text-sm text-danger">{error.message}</p>
  if (!data) return <Loading />
  return (
    <div className="space-y-4">
      {data.recommendations.map((r) => (
        <div key={r.type} className="space-y-3">
          <p className="font-semibold">
            {r.plannedMinutes !== undefined && <span className="mr-2 font-display text-2xl">{r.plannedMinutes}분</span>}
            {r.text}
          </p>
          {!!r.steps?.length && <Steps steps={r.steps} storageKey={`dyg.steps.session-${data.sessionId}-${data.petId}`} />}
        </div>
      ))}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-muted">{dateTime(last.startedAt)} 외출 기준</span>
        <Link to={sessionPath(last.sessionId, asked)} className="link">리포트 보기</Link>
      </div>
    </div>
  )
}

function Memo({ pets, items }: { pets: PetProfile[]; items: Parameters<typeof latestGrade>[0] }) {
  // 처음에는 제안이 있는 아이를 보여 준다.
  const [petId, setPetId] = useState(() => pets.find((p) => latestGrade(items, p.petId))?.petId)
  const at = Math.max(0, pets.findIndex((p) => p.petId === petId))
  const pet = pets[at]
  const last = latestGrade(items, pet.petId)
  const move = (by: number) => setPetId(pets[(at + by + pets.length) % pets.length].petId)
  const arrow = 'flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-white/70'
  return (
    <section className="memo space-y-4 p-5.5 lg:p-7">
      <h2 className="heading">다음 외출 제안</h2>
      {pets.length > 1 ? (
        <div className="-mx-2 flex items-center justify-between gap-2">
          <button type="button" onClick={() => move(-1)} aria-label="이전 아이" className={arrow}><Icon name="left" className="size-5" /></button>
          <span aria-live="polite" className="flex min-w-0 items-center gap-2.5">
            <PetTag pet={pet} large />
            <span className="shrink-0 text-sm text-muted">{at + 1} / {pets.length}</span>
          </span>
          <button type="button" onClick={() => move(1)} aria-label="다음 아이" className={arrow}><Icon name="right" className="size-5" /></button>
        </div>
      ) : <PetTag pet={pet} />}
      {last
        ? <Plan key={`${pet.petId}-${last.sessionId}`} petId={pet.petId} last={last} />
        : <p className="py-3 text-sm text-muted">최근에 분석한 외출이 없어요. 영상을 올리면 여기에 제안을 드려요.</p>}
    </section>
  )
}

/** 홈에서 아이마다 가장 최근의 다음 외출 제안을 넘겨 본다. 아무 기록도 없으면 '처음 할 일'에 맡긴다. */
export default function HomePlan() {
  const pets = usePets()
  const { data } = useSessions(0)
  if (!pets.data || !data || !pets.data.some((p) => latestGrade(data.items, p.petId))) return null
  return <Memo pets={pets.data} items={data.items} />
}
