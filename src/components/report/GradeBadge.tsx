import { gradeOf } from '../../utils/report'

export default function GradeBadge({ grade }: { grade: string | null | undefined }) {
  const g = gradeOf(grade)
  if (!g) return null
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-sm font-semibold ${g.className}`}>
      <span aria-hidden="true">{g.symbol}</span>
      {g.label}
    </span>
  )
}
