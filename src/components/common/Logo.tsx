/** 로고는 여기에서만 그린다. 진짜 로고가 나오면 이 파일의 그림과 글자만 바꾼다. */
export default function Logo({ className = 'text-xl min-[22.5rem]:text-2xl' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap font-display ${className}`}>
      <img src="/favicon.svg" alt="" className="size-[1.6em] [image-rendering:pixelated]" />
      다녀올개!
    </span>
  )
}
