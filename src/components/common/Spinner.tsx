const DOTS = [[10, 2], [16, 4], [18, 10], [16, 16], [10, 18], [4, 16], [2, 10], [4, 4]]

/** 진행 중임을 보여 주는 점 고리. 한 칸씩 끊어 돈다. 뜻은 옆에 글자로 적는다. */
export default function Spinner({ className = 'size-4' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`shrink-0 animate-[spin_1s_steps(8)_infinite] fill-grape motion-reduce:[animation-duration:4s] ${className}`}>
      {DOTS.map(([x, y], i) => <rect key={i} x={x} y={y} width="4" height="4" opacity={0.15 + (i / 7) * 0.85} />)}
    </svg>
  )
}
