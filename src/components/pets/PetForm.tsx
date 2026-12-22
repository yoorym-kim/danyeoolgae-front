import { useState, type FormEvent } from 'react'
import { petErrors, petValues, type PetFormValues } from '../../utils/pet'
import TextField from '../common/TextField'

interface Props {
  title: string
  initial: PetFormValues
  submitLabel: string
  pendingLabel: string
  isPending: boolean
  error?: string
  note?: string
  /** 저장에 성공하면 reset으로 처음 상태로 되돌릴 수 있다 */
  onSubmit: (values: ReturnType<typeof petValues>, reset: () => void) => void
  onCancel?: () => void
}

/** 반려견 등록과 수정이 함께 쓰는 입력 폼. */
export default function PetForm({ title, initial, submitLabel, pendingLabel, isPending, error, note, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState(initial)
  const [touched, setTouched] = useState(false)
  const errors = petErrors(form)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (errors.name || errors.breed || errors.weightKg) return
    onSubmit(petValues(form), () => {
      setForm(initial)
      setTouched(false)
    })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      <TextField label="이름" name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={touched ? errors.name : ''} />
      <TextField label="견종 (선택)" name="breed" value={form.breed} onChange={(e) => setForm({ ...form, breed: e.target.value })} error={touched ? errors.breed : ''} />
      <TextField label="생일 (선택)" name="birthDate" type="date" value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} />
      <TextField label="몸무게 kg (선택)" name="weightKg" type="number" step="0.1" value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} error={touched ? errors.weightKg : ''} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={!!form.neutered} onChange={(e) => setForm({ ...form, neutered: e.target.checked })} />
        중성화했어요
      </label>
      {note && <p className="text-xs text-gray-500">{note}</p>}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={isPending} className="w-full rounded-lg bg-amber-500 py-2 font-semibold text-white disabled:opacity-50">
        {isPending ? pendingLabel : submitLabel}
      </button>
      {onCancel && (
        <button type="button" onClick={onCancel} className="w-full rounded-lg border border-gray-300 py-2 text-sm">취소</button>
      )}
    </form>
  )
}
