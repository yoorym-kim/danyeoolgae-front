/** 글자 로고. 진짜 로고가 나오면 이 파일만 바꾼다. */
export default function Logo({ className = 'text-2xl' }: { className?: string }) {
  return <span className={`font-display leading-tight tracking-tight whitespace-nowrap ${className}`}>다녀올개!</span>
}
