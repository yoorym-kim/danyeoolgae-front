/** 진행 중임을 보여 주는 돌아가는 고리. 뜻은 옆에 글자로 적는다. */
export default function Spinner({ className = 'size-4' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`shrink-0 animate-spin motion-reduce:[animation-duration:3s] ${className}`} fill="none" strokeWidth="3.5" strokeLinecap="round">
      <circle cx="12" cy="12" r="9" className="stroke-coral/25" />
      <path d="M12 3a9 9 0 0 1 9 9" className="stroke-coral" />
    </svg>
  )
}
