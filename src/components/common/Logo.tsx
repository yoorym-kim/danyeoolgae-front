import Icon from './Icon'

/** 말풍선 로고. 진짜 로고가 나오면 이 파일의 그림과 글자만 바꾼다. */
export default function Logo({ className = 'text-xl [--px:2px]', center = false }: { className?: string; center?: boolean }) {
  return (
    <span className={`pixel-box relative mb-3 inline-flex items-center gap-[0.35em] whitespace-nowrap px-[0.7em] py-[0.4em] font-display leading-tight ${className}`}>
      다녀올개!
      <Icon name="pet" className="size-[1.2em] text-grape" />
      <svg aria-hidden="true" viewBox="0 0 7 5" className={`absolute top-full mt-(--p) h-[calc(var(--p)*5)] ${center ? 'left-1/2 -translate-x-1/2' : 'left-[1em]'}`} shapeRendering="crispEdges">
        <path d="M0 0h7v2H6v1H5v1H4v1H2V2H1V1H0z" fill="var(--color-ink)" />
        <path d="M1 0h5v1H5v1H4v1H3V1H1z" fill="#fff" />
      </svg>
    </span>
  )
}
