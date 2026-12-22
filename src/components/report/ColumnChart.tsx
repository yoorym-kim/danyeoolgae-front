interface Props {
  title: string
  hint: string
  columns: { label: string; value: number | null }[]
  max: number
  format: (value: number) => string
}

/** 값 하나를 보여 주는 세로 막대. 칸이 많으면 값 글자는 아래 표에 맡긴다. */
export default function ColumnChart({ title, hint, columns, max, format }: Props) {
  const showValues = columns.length <= 8
  const every = columns.length <= 8 ? 1 : 2
  return (
    <figure className="card space-y-2 p-5 lg:flex lg:h-full lg:flex-col">
      <figcaption className="lg:grow">
        <span className="heading">{title}</span>
        <span className="block text-xs text-mauve">{hint}</span>
      </figcaption>
      <div aria-hidden="true" className="flex h-32 items-end gap-1 border-b border-line pt-4">
        {columns.map((c) => (
          <div key={c.label} className="flex h-full flex-1 flex-col items-center justify-end" title={`${c.label} ${c.value === null ? '기록 없음' : format(c.value)}`}>
            {c.value !== null && (
              <>
                {showValues && <span className="whitespace-nowrap text-[11px] font-semibold text-plum">{format(c.value)}</span>}
                {/* 값이 0이어도 기록이 있다는 것은 보이게 2px를 남긴다 */}
                <div className="w-full max-w-7 shrink-0 rounded-t-lg rounded-b-sm bg-coral" style={{ height: `max(2px, ${(c.value / max) * 80}%)` }} />
              </>
            )}
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="flex gap-1 text-[11px] text-mauve">
        {columns.map((c, i) => (
          <span key={c.label} className="flex-1 whitespace-nowrap text-center">
            {(columns.length - 1 - i) % every === 0 ? c.label : ''}
          </span>
        ))}
      </div>
    </figure>
  )
}
