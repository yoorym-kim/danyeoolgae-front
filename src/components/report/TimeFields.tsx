interface Props {
  legend: string
  /** 영상 시작부터의 초 */
  value: number
  /** 한 시간이 안 되는 영상에는 시간 칸을 두지 않는다 */
  hours: boolean
  onChange: (value: number) => void
}

/** 영상 속 시각을 숫자판으로 적는 칸 */
export default function TimeFields({ legend, value, hours, onChange }: Props) {
  const parts = [
    ...(hours ? [{ label: '시간', size: 3600, max: 23 }] : []),
    { label: '분', size: 60, max: 59 },
    { label: '초', size: 1, max: 59 },
  ]
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="flex gap-2">
        {parts.map(({ label, size, max }) => {
          const now = size === 3600 ? Math.floor(value / 3600) : Math.floor(value / size) % 60
          return (
            <label key={label} className="flex items-center gap-1.5 text-sm">
              <input
                inputMode="numeric"
                aria-label={`${legend} ${label}`}
                value={now}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => {
                  const next = Math.min(Number(e.target.value.replace(/\D/g, '').slice(-2)), max)
                  onChange(value + (next - now) * size)
                }}
                className="field w-16 px-2 text-center"
              />
              {label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
