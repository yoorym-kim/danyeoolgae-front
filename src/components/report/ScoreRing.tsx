const BLOCKS = 20

/** 불안지수 고리. 한 칸이 5점이고, 값은 가운데 숫자로도 읽을 수 있다. */
export default function ScoreRing({ value }: { value: number }) {
  return (
    <div className="relative size-32 sm:size-36 shrink-0">
      <svg aria-hidden="true" viewBox="0 0 64 64" className="size-full" shapeRendering="crispEdges">
        {Array.from({ length: BLOCKS }, (_, i) => {
          const angle = ((i + 0.5) / BLOCKS) * 2 * Math.PI
          const x = Math.round(32 + 27 * Math.sin(angle)) - 3
          const y = Math.round(32 - 27 * Math.cos(angle)) - 3
          return <rect key={i} x={x} y={y} width="6" height="6" className={i < Math.round(value / 5) ? 'fill-grape' : 'fill-white/70'} />
        })}
      </svg>
      <p className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="sr-only">불안지수 </span>
        <span className="font-display text-4xl leading-none">{value}</span>
        <span className="text-sm text-muted"> / 100</span>
      </p>
    </div>
  )
}
