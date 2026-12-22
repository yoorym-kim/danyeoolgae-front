import { pixelPath } from '../../utils/pixel'
import { ICONS } from './iconPixels'

export type IconName = keyof typeof ICONS

/** 글자 옆에 두는 장식용 점 아이콘. 뜻은 항상 글자로도 적는다. */
export default function Icon({ name, className = 'size-6' }: { name: IconName; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 12" className={`shrink-0 ${className}`} fill="currentColor" shapeRendering="crispEdges">
      <path d={pixelPath(ICONS[name], '#')} />
    </svg>
  )
}
