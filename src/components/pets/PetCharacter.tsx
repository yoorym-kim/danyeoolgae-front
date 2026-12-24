import type { PetFace } from '../../types/pet'
import { petLook } from '../../utils/pet'
import Character from '../common/Character'

const POSES = import.meta.glob<string>('../../assets/characters/{wait,pace}-*.webp', { eager: true, import: 'default' })

interface Props {
  pet: PetFace
  /** 불안 등급이면 서성이는 모습으로 그린다 */
  worried?: boolean
  className: string
}

/** 등록한 종과 견종에 맞춘 캐릭터 */
export default function PetCharacter({ pet, worried = false, className }: Props) {
  const look = petLook(pet)
  const pose = worried ? 'pace' : 'wait'
  if (look === 'cat') return <Character name="cat" className={className} />
  if (look === 'mix') return <Character name={pose} className={className} />
  return <img src={POSES[`../../assets/characters/${pose}-${look}.webp`]} alt="" draggable={false} className={`h-auto shrink-0 select-none ${className}`} />
}
