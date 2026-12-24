import { useState, type FormEvent } from 'react'
import { useCorrections, useSaveCorrections } from '../../hooks/useCorrections'
import type { Actual, Correction, Corrections } from '../../types/correction'
import type { TimelineSpan } from '../../types/report'
import { ACTUALS, MAX_CORRECTIONS, mergeCorrections, rangeError, resultText, THANKS } from '../../utils/corrections'
import { clock } from '../../utils/report'
import { KINDS } from '../../utils/timeline'
import Icon from '../common/Icon'
import Modal from '../common/Modal'
import CorrectionList from './CorrectionList'
import TimeFields from './TimeFields'

interface Props {
  sessionId: number
  petId?: number
  spans: TimelineSpan[]
}

// 저장 단추가 아래에 있어도 바뀐 점수가 보이게 한다.
const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest' })

function FixForm({ sessionId, petId, spans, data, onClose }: Props & { data: Corrections; onClose: () => void }) {
  const save = useSaveCorrections(sessionId, petId)
  const [start, setStart] = useState(0)
  const [end, setEnd] = useState(0)
  const [actual, setActual] = useState<Actual>()
  const { items, durationSec } = data
  const hours = durationSec >= 3600
  const invalid = end ? rangeError(start, end, durationSec) : ''
  const next = actual && end && !invalid ? mergeCorrections(items, [{ startSec: start, endSec: end, actual }]) : undefined
  const full = (next?.length ?? 0) > MAX_CORRECTIONS

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!next || full) return
    save.mutate(next, {
      onSuccess: () => {
        setStart(0)
        setEnd(0)
        setActual(undefined)
      },
    })
  }
  const remove = (item: Correction) => save.mutate(items.filter((c) => c.startSec !== item.startSec))
  const picked = spans.findIndex((s) => s.startSec === start && s.endSec === end)

  return (
    <>
      <p className="text-sm text-muted">영상과 다르게 분석한 때가 있으면 실제 모습을 알려 주세요. 알려 주신 대로 점수를 다시 계산해요.</p>
      {save.data && !save.isPending && !save.error && (
        <div ref={reveal} role="status" className="space-y-1 rounded-2xl bg-calm p-4 text-sm text-calm-ink">
          <p className="font-bold">{resultText(save.data)}</p>
          {!!save.data.items.length && <p>{THANKS}</p>}
        </div>
      )}
      <form onSubmit={submit} className="space-y-4">
        {!!spans.length && (
          <label className="block text-sm font-medium">
            분석한 구간에서 고르기
            <select
              value={picked}
              onChange={(e) => {
                const span = spans[Number(e.target.value)]
                setStart(span?.startSec ?? 0)
                setEnd(span?.endSec ?? 0)
              }}
              className="field mt-2"
            >
              <option value={-1}>직접 적을게요</option>
              {spans.map((s, i) => <option key={s.startSec} value={i}>{clock(s.startSec)} ~ {clock(s.endSec)} {KINDS[s.kind].label}</option>)}
            </select>
          </label>
        )}
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <TimeFields legend="시작" value={start} hours={hours} onChange={setStart} />
          <TimeFields legend="끝" value={end} hours={hours} onChange={setEnd} />
        </div>
        <p className={`text-xs ${invalid ? 'text-danger' : 'text-muted'}`}>{invalid || `영상 시작부터 잰 시간이에요. 영상은 ${clock(durationSec)}까지예요.`}</p>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">실제로는 어땠나요?</legend>
          <div className="grid grid-cols-2 gap-2.5">
            {(Object.keys(ACTUALS) as Actual[]).map((key) => (
              <label key={key} className="flex cursor-pointer flex-col justify-center rounded-2xl bg-white px-3.5 py-2.5 text-sm inset-ring-1 inset-ring-edge/45 has-checked:bg-violet/14 has-checked:inset-ring-2 has-checked:inset-ring-violet has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink">
                <input type="radio" name="actual" checked={actual === key} onChange={() => setActual(key)} className="sr-only" />
                <span className="flex items-center gap-1.5 font-bold"><span aria-hidden="true" className={`size-2.5 rounded-full ${ACTUALS[key].fill}`} />{ACTUALS[key].label}</span>
                <span className="text-xs text-muted">{ACTUALS[key].hint}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {full && <p role="alert" className="text-sm text-danger">한 기록에서 {MAX_CORRECTIONS}곳까지 고칠 수 있어요.</p>}
        {save.error && <p role="alert" className="text-sm text-danger">{save.error.message}</p>}
        <button type="submit" disabled={!next || full || save.isPending} className="btn w-full">{save.isPending ? '다시 계산하는 중…' : '고치고 다시 계산하기'}</button>
      </form>
      {!!items.length && (
        <section className="space-y-2 border-t border-line pt-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-bold">고친 구간 {items.length}개</h3>
            <button type="button" disabled={save.isPending} onClick={() => window.confirm('고친 구간을 모두 지우고 처음 분석한 결과로 되돌릴까요?') && save.mutate([])} className="link min-h-11 text-sm">모두 되돌리기</button>
          </div>
          <CorrectionList items={items} action={(c) => <button type="button" disabled={save.isPending} onClick={() => remove(c)} aria-label={`${clock(c.startSec)}부터 고친 구간 지우기`} className="btn-small">지우기</button>} />
        </section>
      )}
      <button type="button" onClick={onClose} className="btn-line w-full">닫기</button>
    </>
  )
}

/** 영상과 다르게 분석한 구간을 보호자가 바로잡는다. */
export default function FixAnalysis({ sessionId, petId, spans }: Props) {
  const { data } = useCorrections(sessionId, petId)
  const [open, setOpen] = useState(false)
  if (!data) return null
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <button type="button" onClick={() => setOpen(true)} className="btn-small gap-1.5 print:hidden"><Icon name="edit" className="size-4.5" />실제와 다른 분석이 있나요?</button>
      {!!data.items.length && <span className="text-sm text-muted">직접 고친 구간 {data.items.length}개를 반영했어요</span>}
      {open && (
        <Modal title="실제와 다른 분석이 있나요?" onClose={() => setOpen(false)}>
          <FixForm sessionId={sessionId} petId={petId} spans={spans} data={data} onClose={() => setOpen(false)} />
        </Modal>
      )}
    </div>
  )
}
