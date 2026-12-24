import { useState } from 'react'
import { ANY_LENGTH, LAST, moveEnd, moveStart, rangeText, stopText, type LengthRange } from '../../utils/outingLength'

interface Props {
  value: LengthRange
  onApply: (value: LengthRange) => void
}

/** 외출 시간의 시작과 끝을 조정바로 고른다. 움직이는 동안에는 조회하지 않고 단추를 눌러야 적용한다. */
export default function LengthFilter({ value, onApply }: Props) {
  const [draft, setDraft] = useState(value)
  const [start, end] = draft
  const left = (start / LAST) * 100
  const right = (end / LAST) * 100
  return (
    <div className="card space-y-4 p-5 lg:max-w-lg">
      <p role="status" className="text-center font-bold">{rangeText(draft)}</p>
      <div className="range-pair">
        <span aria-hidden="true" className="absolute inset-x-3.5 top-1/2 h-2 -translate-y-1/2 rounded-full bg-lilac">
          <span className="absolute inset-y-0 rounded-full bg-violet" style={{ left: `${left}%`, right: `${100 - right}%` }} />
        </span>
        <input type="range" min={0} max={LAST} value={start} aria-label="가장 짧은 외출 시간" aria-valuetext={stopText(start)} onChange={(e) => setDraft(moveStart(draft, Number(e.target.value)))} />
        <input type="range" min={0} max={LAST} value={end} aria-label="가장 긴 외출 시간" aria-valuetext={stopText(end)} onChange={(e) => setDraft(moveEnd(draft, Number(e.target.value)))} />
      </div>
      <div className="flex justify-between text-xs text-muted"><span>0분</span><span>제한 없음</span></div>
      <p className="text-xs text-muted">분석이 끝나 외출 시간을 아는 기록에서 찾아요.</p>
      <div className="flex gap-4">
        <button type="button" onClick={() => { setDraft(ANY_LENGTH); onApply(ANY_LENGTH) }} className="btn-line flex-1">초기화</button>
        <button type="button" onClick={() => onApply(start === 0 && end === LAST ? ANY_LENGTH : draft)} className="btn flex-1">적용하기</button>
      </div>
    </div>
  )
}
