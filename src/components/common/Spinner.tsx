/** 진행 중임을 보여 주는 고리. 뜻은 옆에 글자로 적는다. */
export default function Spinner({ className = 'size-4' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`shrink-0 animate-spin fill-none stroke-[4] motion-reduce:[animation-duration:4s] ${className}`}>
      <circle cx="12" cy="12" r="9" className="stroke-violet/25" />
      <path d="M12 3a9 9 0 0 1 9 9" strokeLinecap="round" className="stroke-violet-deep" />
    </svg>
  )
}
