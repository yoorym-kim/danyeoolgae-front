import type { ReactNode } from 'react'
import Icon from '../common/Icon'

interface Props {
  type: 'radio' | 'checkbox'
  checked: boolean
  onChange: (checked: boolean) => void
  /** 동그란 얼굴과 이름 */
  children: ReactNode
}

/** 둥근 얼굴을 눌러 고르는 단추. 고르면 테두리에 색이 들고 체크 표시가 붙는다. */
export default function PetPick({ type, checked, onChange, children }: Props) {
  return (
    <label className="story-pick">
      <input type={type} name={type === 'radio' ? 'pet' : undefined} className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {children}
      {checked && <span aria-hidden="true" className="absolute top-11 right-0.5 flex size-5.5 items-center justify-center rounded-full bg-ink text-white ring-2 ring-white"><Icon name="check" className="size-3.5" /></span>}
    </label>
  )
}
