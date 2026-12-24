import type { IconName } from './Icon'
import Icon from './Icon'

interface Props<T extends string> {
  label: string
  icon: IconName
  value: T
  options: readonly { key: T; label: string }[]
  onChange: (value: T) => void
}

/** 아이콘이 붙은 작은 고르기 단추. 누르면 휴대폰에서는 기기의 선택 창이, 넓은 화면에서는 목록이 열린다. */
export default function PickSelect<T extends string>({ label, icon, value, options, onChange }: Props<T>) {
  return (
    <span className="relative inline-flex shrink-0">
      <Icon name={icon} className="pointer-events-none absolute top-1/2 left-2.5 size-4.5 -translate-y-1/2" />
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T)} className="pick">
        {options.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
      </select>
    </span>
  )
}
