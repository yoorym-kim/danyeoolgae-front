import { useState } from 'react'
import { useSuggestion, useTrainingRule, useUpdateTrainingRule } from '../../hooks/usePets'
import { ApiError } from '../../lib/api/client'
import type { TrainingRule } from '../../types/pet'
import Modal from '../common/Modal'
import NextOuting from '../report/NextOuting'

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1)

function RuleForm({ petId, rule, onClose }: { petId: number; rule: TrainingRule; onClose: () => void }) {
  const [success, setSuccess] = useState(rule.consecutiveSuccess)
  const [minutes, setMinutes] = useState(rule.increaseMinutes)
  const update = useUpdateTrainingRule(petId)
  const fields = [
    { id: 'rule-success', label: '안정이 이어진 횟수', unit: '회', max: 10, value: success, set: setSuccess },
    { id: 'rule-minutes', label: '한 번에 늘리는 시간', unit: '분', max: 30, value: minutes, set: setMinutes },
  ]
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        update.mutate({ consecutiveSuccess: success, increaseMinutes: minutes }, { onSuccess: onClose })
      }}
    >
      {fields.map((f) => (
        <div key={f.id} className="space-y-2">
          <label htmlFor={f.id} className="block text-sm font-medium">{f.label}</label>
          <select id={f.id} className="field" value={f.value} onChange={(e) => f.set(Number(e.target.value))}>
            {upTo(f.max).map((n) => <option key={n} value={n}>{n}{f.unit}</option>)}
          </select>
        </div>
      ))}
      <p className="text-xs text-muted">처음 값은 3회, 5분이에요. 아이에게 맞는 속도는 전문가와 상의해 정해 주세요.</p>
      {update.error && <p role="alert" className="text-sm text-danger">{update.error.message}</p>}
      <button disabled={update.isPending} className="btn w-full">{update.isPending ? '저장 중…' : '저장하기'}</button>
    </form>
  )
}

/** 최근 기록으로 정한 다음 외출 시간과, 그 시간을 정하는 규칙 */
export default function OutingPlan({ petId, cat }: { petId: number; cat: boolean }) {
  const { data, error } = useSuggestion(petId)
  const rule = useTrainingRule(petId)
  const [editing, setEditing] = useState(false)
  const learning = error instanceof ApiError && error.code === 'LEARNING_PERIOD'

  return (
    <div className="space-y-3">
      {data && <NextOuting items={[{ type: data.type, plannedMinutes: data.plannedMinutes, text: data.reason, steps: data.steps }]} storageKey={`pet-${petId}`} cat={cat} />}
      {error && (
        <section className="card space-y-2 p-5">
          <h2 className="heading">다음 외출 제안</h2>
          <p {...(learning ? {} : { role: 'alert' })} className={`text-sm ${learning ? 'text-muted' : 'text-danger'}`}>{error.message}</p>
        </section>
      )}
      {rule.data && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <p className="text-sm text-muted">안정이 {rule.data.consecutiveSuccess}회 이어지면 {rule.data.increaseMinutes}분 늘려요.</p>
          <button type="button" onClick={() => setEditing(true)} className="btn-small">규칙 바꾸기</button>
        </div>
      )}
      {data && <p role="note" className="px-1 text-xs text-muted">{data.disclaimer}</p>}
      {editing && rule.data && (
        <Modal title="외출 시간 늘리는 규칙" onClose={() => setEditing(false)}>
          <RuleForm petId={petId} rule={rule.data} onClose={() => setEditing(false)} />
        </Modal>
      )}
    </div>
  )
}
