import type { Point, ZoneDraft } from '../../types/zone'
import { toNormalized } from '../../utils/zones'

interface Props {
  background?: string
  zones: ZoneDraft[]
  points: Point[]
  /** 없으면 보여 주기만 한다 */
  onAddPoint?: (point: Point) => void
}

const toSvg = (points: Point[]) => points.map((p) => p.join(',')).join(' ')
const at = ([x, y]: Point) => ({ left: `${x * 100}%`, top: `${y * 100}%` })
const center = (points: Point[]): Point => [
  points.reduce((sum, p) => sum + p[0], 0) / points.length,
  points.reduce((sum, p) => sum + p[1], 0) / points.length,
]

/** 좌표가 0~1이라 배경 크기에 맞춰 그대로 늘어난다. 구역은 번호와 이름으로 구분한다. */
export default function ZoneCanvas({ background, zones, points, onAddPoint }: Props) {
  return (
    <div className="relative select-none overflow-hidden pixel-clip bg-lavender-soft">
      {background ? (
        <img src={background} alt="구역을 그릴 배경" className="block w-full" draggable={false} />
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
        {zones.map((z) => (
          <polygon key={z.key} points={toSvg(z.polygon)} vectorEffect="non-scaling-stroke" className="fill-white/40 stroke-ink stroke-2" />
        ))}
        {points.length > 1 && (
          <polyline points={toSvg(points)} vectorEffect="non-scaling-stroke" strokeDasharray="6 4" className="fill-none stroke-grape stroke-3" />
        )}
      </svg>
      {zones.map((z, i) => (
        <span key={z.key} style={at(center(z.polygon))} className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap pixel-clip-sm bg-white/90 px-2.5 py-0.5 text-xs font-semibold">
          {i + 1}. {z.name}
        </span>
      ))}
      {points.map((p, i) => (
        <span key={i} style={at(p)} className="pointer-events-none absolute flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center bg-butter text-[11px] font-bold text-ink ring-2 ring-ink">
          {i + 1}
        </span>
      ))}
    </div>
  )
}
