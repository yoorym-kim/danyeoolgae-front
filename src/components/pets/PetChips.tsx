import type { PetProfile } from '../../types/pet'
import PetAvatar from './PetAvatar'

interface Props {
  pets: PetProfile[]
  /** undefined는 모두 */
  value: number | undefined
  onChange: (petId: number | undefined) => void
  legend: string
  /** '모두' 단추를 함께 둔다 */
  all?: boolean
}

/** 아이를 얼굴과 이름으로 고르는 단추 */
export default function PetChips({ pets, value, onChange, legend, all = false }: Props) {
  return (
    <fieldset className="flex flex-wrap gap-2">
      <legend className="sr-only">{legend}</legend>
      {all && (
        <label className="chip">
          <input type="radio" name="pet" className="sr-only" checked={value === undefined} onChange={() => onChange(undefined)} />
          모두
        </label>
      )}
      {pets.map((p) => (
        <label key={p.petId} className="chip chip-pet">
          <input type="radio" name="pet" className="sr-only" checked={value === p.petId} onChange={() => onChange(p.petId)} />
          <PetAvatar pet={p} />
          {p.name}
        </label>
      ))}
    </fieldset>
  )
}
