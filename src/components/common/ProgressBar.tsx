export default function ProgressBar({ label, ratio }: { label: string; ratio: number }) {
  const percent = Math.floor(Math.min(Math.max(ratio, 0), 1) * 100)
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm text-muted">
        <span>{label}</span>
        <span>{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="bar"
      >
        <div className="bg-violet transition-[width]" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
