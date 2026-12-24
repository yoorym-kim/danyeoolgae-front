import type { ReactNode } from 'react'
import type { Point, ZoneDraft } from '../../types/zone'
import { center, toNormalized, toSvg } from '../../utils/zones'

interface Props {
  background?: string
  zones: ZoneDraft[]
  /** 고치는 중이라 그리지 않을 구역의 key */
  hidden?: string
  points: Point[]
  /** 찍은 점을 이어 영역으로 채운다 */
  closed?: boolean
  /** 없으면 보여 주기만 한다 */
  onAddPoint?: (point: Point) => void
  /** 배경을 불러오지 못했다 */
  onBroken?: () => void
  /** 그림 아래에 붙는 막대 */
  toolbar?: ReactNode
}

const at = ([x, y]: Point) => ({ left: `${x * 100}%`, top: `${y * 100}%` })

/** 좌표가 0~1이라 배경 크기에 맞춰 그대로 늘어난다. 구역은 번호와 이름으로 구분한다. */
export default function ZoneCanvas({ background, zones, hidden, points, closed = false, onAddPoint, onBroken, toolbar }: Props) {
  return (
    <div className="overflow-hidden rounded-2xl bg-lilac">
      <div className="relative select-none overflow-hidden">
        {background ? (
          <img src={background} alt="카메라 화면" className="block w-full" draggable={false} onError={onBroken} />
        ) : (
          <div className="aspect-video" />
        )}
        <svg
          viewBox="0 0 1 1"
          preserveAspectRatio="none"
          role="img"
          aria-label={onAddPoint ? '구역 그리기 영역' : '지정한 구역'}
          className={`absolute inset-0 h-full w-full ${background && onAddPoint ? 'cursor-crosshair touch-manipulation' : ''}`}
          onClick={(e) => {
            if (background) onAddPoint?.(toNormalized(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect()))
          }}
        >
          {zones.map((z) => z.key !== hidden && (
            <polygon key={z.key} points={toSvg(z.polygon)} vectorEffect="non-scaling-stroke" className="fill-violet/25 stroke-violet-deep stroke-2" />
          ))}
          {closed ? (
            <polygon points={toSvg(points)} vectorEffect="non-scaling-stroke" className="fill-violet/45 stroke-violet-deep stroke-3" />
          ) : points.length > 1 && (
            <polyline points={toSvg(points)} vectorEffect="non-scaling-stroke" strokeDasharray="6 4" className="fill-none stroke-violet stroke-3" />
          )}
        </svg>
        {zones.map((z, i) => z.key !== hidden && (
          <span key={z.key} style={at(center(z.polygon))} className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-semibold">
            {i + 1}. {z.name}
          </span>
        ))}
        {!closed && points.map((p, i) => (
          <span key={i} style={at(p)} className="pointer-events-none absolute flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-violet-deep text-[11px] font-bold text-white ring-2 ring-white">
            {i + 1}
          </span>
        ))}
      </div>
      {toolbar}
    </div>
  )
}
