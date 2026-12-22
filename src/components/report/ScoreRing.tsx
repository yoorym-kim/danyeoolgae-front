const R = 52
const LENGTH = 2 * Math.PI * R

/** 불안지수 고리. 값은 가운데 숫자로도 읽을 수 있다. */
export default function ScoreRing({ value }: { value: number }) {
  return (
    <div className="relative size-28 sm:size-36 shrink-0">
      <svg aria-hidden="true" viewBox="0 0 120 120" className="size-full -rotate-90 fill-none" strokeWidth="13" strokeLinecap="round">
        <circle cx="60" cy="60" r={R} className="stroke-white/15" />
        {value > 0 && <circle cx="60" cy="60" r={R} className="stroke-coral" strokeDasharray={`${(value / 100) * LENGTH} ${LENGTH}`} />}
      </svg>
      <p className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="sr-only">불안지수 </span>
        <span className="font-display text-4xl sm:text-5xl leading-none">{value}</span>
        <span className="text-sm text-mauve"> / 100</span>
      </p>
    </div>
  )
}
