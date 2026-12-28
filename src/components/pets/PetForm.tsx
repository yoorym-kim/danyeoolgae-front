import { useState, type FormEvent, type KeyboardEvent } from 'react'
import type { PhotoChange } from '../../hooks/usePets'
import { birthInput, breedLabel, breedsOf, isWeightInput, petErrors, petValues, SEXES, SPECIES, trimWeight, type PetFormValues, type Species } from '../../utils/pet'
import TextField from '../common/TextField'
import CatNotice from './CatNotice'
import PhotoField from './PhotoField'

interface Props {
  initial: PetFormValues
  photoUrl?: string | null
  /** 이미 등록한 아이. 종은 바꿀 수 없다 */
  registered?: boolean
  submitLabel: string
  pendingLabel?: string
  isPending?: boolean
  error?: string
  onSubmit: (values: ReturnType<typeof petValues>, photo: PhotoChange, species: Species) => void
  onCancel?: () => void
}

const OTHER = 'other'
const Required = () => <span aria-hidden="true" className="ml-0.5 text-danger">*</span>

/** 엔터는 등록이 아니라 다음 칸으로 넘어가는 데 쓴다. 등록은 단추로만 한다. */
function enterToNext(e: KeyboardEvent<HTMLFormElement>) {
  const el = e.target
  if (e.key !== 'Enter' || !(el instanceof HTMLInputElement) || el.type === 'file') return
  e.preventDefault()
  if (e.nativeEvent.isComposing) return
  const fields = [...e.currentTarget.querySelectorAll<HTMLElement>('input:not([type=file]):not(:disabled), select')]
  const next = fields[fields.indexOf(el) + 1]
  if (next) next.focus()
  else el.blur()
}

/** 반려동물 등록과 수정이 함께 쓰는 입력 폼. */
export default function PetForm({ initial, photoUrl, registered = false, submitLabel, pendingLabel = submitLabel, isPending = false, error, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState(initial)
  const [photo, setPhoto] = useState<PhotoChange>()
  const [touched, setTouched] = useState(false)
  const [otherBreed, setOtherBreed] = useState(!!initial.breed && !breedsOf(initial.species).includes(initial.breed))
  const errors = petErrors(form, initial.name)

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setTouched(true)
    const wrong = (['name', 'sex', 'breed', 'birthDate', 'weightKg'] as const).find((k) => errors[k])
    if (!wrong) return onSubmit(petValues(form), photo, form.species)
    e.currentTarget.querySelector<HTMLElement>(`[name="${wrong}"]`)?.focus()
  }

  return (
    <form onSubmit={submit} onKeyDown={enterToNext} noValidate className="space-y-6">
      <div className="space-y-5">
        <PhotoField pet={{ name: form.name, species: form.species, breed: form.breed, photoUrl }} value={photo} onChange={setPhoto} />
        <p className="text-xs text-muted"><Required /> 표시는 꼭 입력해 주세요.</p>
        <fieldset className="space-y-3">
          <legend className="text-sm font-bold">종류<Required /></legend>
          <div className="flex flex-wrap gap-4">
            {SPECIES.filter((s) => !registered || s.value === form.species).map((s) => (
              <label key={s.value} className="chip">
                <input
                  type="radio"
                  name="species"
                  className="sr-only"
                  checked={form.species === s.value}
                  onChange={() => {
                    setForm({ ...form, species: s.value, breed: '' })
                    setOtherBreed(false)
                  }}
                />
                {s.label}
              </label>
            ))}
          </div>
          {form.species === 'CAT' && <CatNotice />}
        </fieldset>
        <TextField label={<>이름<Required /></>} required name="name" maxLength={20} autoComplete="off" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={touched ? errors.name : ''} hint="한글, 영문, 숫자로 20자까지" />
        <fieldset className="space-y-3">
          <legend className="text-sm font-bold">성별<Required /></legend>
          <div className="flex flex-wrap gap-4">
            {SEXES.map((s) => (
              <label key={s.value} className="chip">
                <input type="radio" name="sex" className="sr-only" checked={form.sex === s.value} onChange={() => setForm({ ...form, sex: s.value })} />
                {s.label}
              </label>
            ))}
          </div>
          {touched && errors.sex && <p className="text-sm text-danger">{errors.sex}</p>}
        </fieldset>
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input type="checkbox" checked={!!form.neutered} onChange={(e) => setForm({ ...form, neutered: e.target.checked })} />
          중성화했어요
        </label>
        <label className="block text-sm font-medium">
          {breedLabel(form.species)}
          <select
            className="field mt-2.5"
            value={otherBreed ? OTHER : form.breed}
            onChange={(e) => {
              const other = e.target.value === OTHER
              setOtherBreed(other)
              setForm({ ...form, breed: other ? '' : e.target.value })
            }}
          >
            <option value="">골라 주세요</option>
            {breedsOf(form.species).map((b) => <option key={b}>{b}</option>)}
            <option value={OTHER}>직접 입력</option>
          </select>
        </label>
        {otherBreed && <TextField label={`${breedLabel(form.species)} 직접 입력`} name="breed" autoComplete="off" value={form.breed} onChange={(e) => setForm({ ...form, breed: e.target.value })} error={touched ? errors.breed : ''} />}
        <TextField label="생일" name="birthDate" inputMode="numeric" autoComplete="off" placeholder="예: 20210305" value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: birthInput(e.target.value) })} error={touched ? errors.birthDate : ''} hint="숫자만 이어서 입력해 주세요" />
        <TextField label="몸무게 (kg)" name="weightKg" inputMode="decimal" autoComplete="off" placeholder="예: 3.25" value={form.weightKg} onChange={(e) => isWeightInput(e.target.value) && setForm({ ...form, weightKg: e.target.value })} onBlur={() => setForm({ ...form, weightKg: trimWeight(form.weightKg) })} error={touched ? errors.weightKg : ''} />
      </div>
      <div className="space-y-4">
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <div className="flex gap-4">
          {onCancel && <button type="button" onClick={onCancel} disabled={isPending} className="btn-line flex-1">취소</button>}
          <button type="submit" disabled={isPending} className="btn flex-1">
            {isPending ? pendingLabel : submitLabel}
          </button>
        </div>
      </div>
    </form>
  )
}
