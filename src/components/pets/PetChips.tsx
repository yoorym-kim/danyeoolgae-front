import type { PetProfile } from '../../types/pet'
import Icon from '../common/Icon'
import PetPick from './PetPick'
import PetTag from './PetTag'

interface Props {
  pets: PetProfile[]
  /** undefined는 모두 */
  value: number | undefined
  onChange: (petId: number | undefined) => void
  legend: string
  /** '모두' 단추를 함께 둔다 */
  all?: boolean
}

/** 아이 하나를 둥근 얼굴로 고른다. */
export default function PetChips({ pets, value, onChange, legend, all = false }: Props) {
  return (
    <fieldset className="flex flex-wrap gap-x-3 gap-y-4">
      <legend className="sr-only">{legend}</legend>
      {all && (
        <PetPick type="radio" checked={value === undefined} onChange={() => onChange(undefined)}>
          <span className="flex w-18 flex-col items-center gap-1 text-sm leading-tight font-bold">
            <span className="story-ring"><span className="flex size-15 items-center justify-center rounded-full bg-lilac"><Icon name="pet" className="size-7" /></span></span>
            <span className="story-name">모두</span>
          </span>
        </PetPick>
      )}
      {pets.map((p) => (
        <PetPick key={p.petId} type="radio" checked={value === p.petId} onChange={() => onChange(p.petId)}>
          <PetTag pet={p} large />
        </PetPick>
      ))}
    </fieldset>
  )
}
