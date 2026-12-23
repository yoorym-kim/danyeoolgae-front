import { useState, type FormEvent } from 'react'
import type { PhotoChange } from '../../hooks/usePets'
import { BREEDS, petErrors, petValues, type PetFormValues } from '../../utils/pet'
import TextField from '../common/TextField'
import PhotoField from './PhotoField'

interface Props {
  initial: PetFormValues
  photoUrl?: string | null
  submitLabel: string
  pendingLabel: string
  isPending: boolean
  error?: string
  note?: string
  onSubmit: (values: ReturnType<typeof petValues>, photo: PhotoChange) => void
  onCancel?: () => void
}

/** 반려동물 등록과 수정이 함께 쓰는 입력 폼. */
export default function PetForm({ initial, photoUrl, submitLabel, pendingLabel, isPending, error, note, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState(initial)
  const [photo, setPhoto] = useState<PhotoChange>()
  const [touched, setTouched] = useState(false)
  const errors = petErrors(form)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (errors.name || errors.breed || errors.weightKg) return
    onSubmit(petValues(form), photo)
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <PhotoField pet={{ name: form.name, breed: form.breed, photoUrl }} value={photo} onChange={setPhoto} />
      <TextField label="이름" name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={touched ? errors.name : ''} />
      <TextField label="견종 (선택)" name="breed" list="breeds" autoComplete="off" placeholder="예: 말티즈" value={form.breed} onChange={(e) => setForm({ ...form, breed: e.target.value })} error={touched ? errors.breed : ''} />
      <datalist id="breeds">{BREEDS.map((b) => <option key={b} value={b} />)}</datalist>
      <TextField label="생일 (선택)" name="birthDate" type="date" value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} />
      <TextField label="몸무게 kg (선택)" name="weightKg" type="number" step="0.1" value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} error={touched ? errors.weightKg : ''} />
      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input type="checkbox" checked={!!form.neutered} onChange={(e) => setForm({ ...form, neutered: e.target.checked })} />
        중성화했어요
      </label>
      {note && <p className="text-xs text-muted">{note}</p>}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <div className="flex gap-4">
        {onCancel && <button type="button" onClick={onCancel} disabled={isPending} className="btn-line flex-1">취소</button>}
        <button type="submit" disabled={isPending} className="btn flex-1">
          {isPending ? pendingLabel : submitLabel}
        </button>
      </div>
    </form>
  )
}
