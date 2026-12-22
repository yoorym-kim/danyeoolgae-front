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
    <figure className="space-y-1 lg:flex lg:h-full lg:flex-col">
      <figcaption className="lg:grow">
        <span className="font-semibold">{title}</span>
        <span className="block text-xs text-gray-500">{hint}</span>
      </figcaption>
      <div aria-hidden="true" className="flex h-32 items-end gap-0.5 border-b border-gray-300 pt-4">
        {columns.map((c) => (
          <div key={c.label} className="flex h-full flex-1 flex-col items-center justify-end" title={`${c.label} ${c.value === null ? '기록 없음' : format(c.value)}`}>
            {c.value !== null && (
              <>
                {showValues && <span className="whitespace-nowrap text-[10px] text-gray-700">{format(c.value)}</span>}
                {/* 값이 0이어도 기록이 있다는 것은 보이게 2px를 남긴다 */}
                <div className="w-full max-w-6 shrink-0 rounded-t bg-amber-600" style={{ height: `max(2px, ${(c.value / max) * 80}%)` }} />
              </>
            )}
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="flex gap-0.5 text-[10px] text-gray-500">
        {columns.map((c, i) => (
          <span key={c.label} className="flex-1 whitespace-nowrap text-center">
            {(columns.length - 1 - i) % every === 0 ? c.label : ''}
          </span>
        ))}
      </div>
    </figure>
  )
}
