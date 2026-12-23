import Character from './Character'

/** 화면이나 구역을 불러오는 동안 보여 주는 강아지와 글자 */
export default function Loading({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 py-2 ${className}`}>
      <Character name="pace" className="w-12" />
      <p className="text-sm text-muted">불러오는 중…</p>
    </div>
  )
}
