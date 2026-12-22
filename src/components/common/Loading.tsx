import PawTrail from './PawTrail'

/** 화면이나 구역을 불러오는 동안 보여 주는 발자국과 글자 */
export default function Loading({ className = '' }: { className?: string }) {
  return (
    <div className={`flex flex-col items-start gap-2 py-2 ${className}`}>
      <PawTrail className="h-10" />
      <p className="text-sm text-muted">불러오는 중…</p>
    </div>
  )
}
