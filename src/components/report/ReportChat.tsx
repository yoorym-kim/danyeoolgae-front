import { useRef, useState, type FormEvent } from 'react'
import { useChat, useSaveCorrections } from '../../hooks/useCorrections'
import type { ChatTurn, Correction } from '../../types/correction'
import { MAX_CORRECTIONS, MAX_HISTORY, MAX_MESSAGE, mergeCorrections, resultText, THANKS } from '../../utils/corrections'
import CorrectionList from './CorrectionList'

const EXAMPLES = ['왜 이런 점수가 나왔어요?', '지난 외출과 뭐가 달라요?', '10분부터 15분까지는 놀고 있었어요']

interface Turn extends ChatTurn {
  id: number
  proposal?: Correction[]
}

interface Props {
  sessionId: number
  petId?: number
  /** 이미 고친 구간. 제안을 받아들이면 여기에 더한다 */
  items: Correction[]
}

/** AI가 고치자고 한 구간. 보호자가 눌러야만 저장한다. */
function Proposal({ sessionId, petId, items, proposal }: Props & { proposal: Correction[] }) {
  const save = useSaveCorrections(sessionId, petId)
  const [declined, setDeclined] = useState(false)
  const next = mergeCorrections(items, proposal)
  if (save.data) {
    return (
      <div role="status" className="space-y-1 rounded-2xl bg-calm p-4 text-sm text-calm-ink">
        <p className="font-bold">{resultText(save.data)}</p>
        <p>{THANKS}</p>
      </div>
    )
  }
  if (declined) return <p className="text-sm text-muted">고치지 않았어요.</p>
  return (
    <div className="space-y-3 rounded-2xl bg-white p-4 inset-ring-1 inset-ring-violet/40">
      <p className="text-sm font-bold">이렇게 고칠까요?</p>
      <CorrectionList items={proposal} />
      {next.length > MAX_CORRECTIONS && <p className="text-sm text-danger">한 기록에서 {MAX_CORRECTIONS}곳까지 고칠 수 있어요. 고친 구간을 먼저 지워 주세요.</p>}
      {save.error && <p role="alert" className="text-sm text-danger">{save.error.message}</p>}
      <div className="flex flex-wrap gap-2.5">
        <button type="button" disabled={save.isPending || next.length > MAX_CORRECTIONS} onClick={() => save.mutate(next)} className="btn-small bg-ink! text-white!">{save.isPending ? '다시 계산하는 중…' : '이대로 고치기'}</button>
        <button type="button" disabled={save.isPending} onClick={() => setDeclined(true)} className="btn-small">아니에요</button>
      </div>
    </div>
  )
}

/** 리포트를 두고 AI와 짧게 이야기한다. 대화는 저장하지 않아 화면을 벗어나면 사라진다. */
export default function ReportChat({ sessionId, petId, items }: Props) {
  const [turns, setTurns] = useState<Turn[]>([])
  const [text, setText] = useState('')
  const chat = useChat(sessionId, petId)
  const input = useRef<HTMLTextAreaElement>(null)

  const send = (e?: FormEvent) => {
    e?.preventDefault()
    const message = text.trim()
    if (!message || chat.isPending) return
    const history = turns.slice(-MAX_HISTORY).map(({ role, text }) => ({ role, text }))
    setTurns([...turns, { id: turns.length, role: 'USER', text: message }])
    setText('')
    chat.mutate({ message, history }, {
      onSuccess: ({ reply, corrections }) =>
        setTurns((all) => [...all, { id: all.length, role: 'ASSISTANT', text: reply, proposal: corrections.length ? corrections : undefined }]),
      // 보내지 못한 말은 입력칸으로 되돌려 다시 보낼 수 있게 한다.
      onError: () => {
        setTurns((all) => all.slice(0, -1))
        setText(message)
      },
    })
  }

  return (
    <div className="space-y-4 border-t border-line pt-4 print:hidden">
      <div className="space-y-1">
        <h3 className="font-bold">궁금하거나 실제와 다른 점이 있나요?</h3>
        <p className="text-sm text-muted">AI에게 물어보거나 실제 모습을 알려 주세요. 고칠 곳을 찾아 드리고, 확인하시면 점수를 다시 계산해요.</p>
      </div>
      <div role="log" aria-label="AI와 나눈 대화" className="space-y-3 empty:hidden">
        {turns.map((t) => (
          <div key={t.id} className={t.role === 'USER' ? 'flex justify-end' : 'space-y-2.5 sm:max-w-[80%]'}>
            <p className={`w-fit px-4 py-2.5 text-[0.9375rem] leading-relaxed whitespace-pre-wrap ${t.role === 'USER' ? 'max-w-[85%] rounded-3xl rounded-br-lg bg-violet-deep text-white' : 'rounded-3xl rounded-bl-lg bg-lilac'}`}>
              <span className="sr-only">{t.role === 'USER' ? '나: ' : 'AI: '}</span>{t.text}
            </p>
            {t.proposal && <Proposal sessionId={sessionId} petId={petId} items={items} proposal={t.proposal} />}
          </div>
        ))}
        {chat.isPending && <p className="w-fit animate-pulse rounded-3xl rounded-bl-lg bg-lilac px-4 py-2.5 text-sm text-muted">답을 쓰고 있어요…</p>}
      </div>
      {!turns.length && (
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((example) => (
            <button key={example} type="button" onClick={() => { setText(example); input.current?.focus() }} className="min-h-11 rounded-full bg-lilac px-4 text-sm font-semibold text-violet-deep hover:bg-violet/20">{example}</button>
          ))}
        </div>
      )}
      <form onSubmit={send} className="space-y-2">
        <div className="flex items-end gap-2.5">
          <textarea
            ref={input}
            rows={2}
            maxLength={MAX_MESSAGE}
            value={text}
            aria-label="AI에게 할 말"
            placeholder="예: 10분쯤에는 물을 마시러 갔어요"
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) send(e)
            }}
            className="field min-w-0 flex-1 resize-none"
          />
          <button type="submit" disabled={!text.trim() || chat.isPending} className="btn shrink-0 px-5">보내기</button>
        </div>
        {chat.error && <p role="alert" className="text-sm text-danger">{chat.error.message}</p>}
        <p className="text-xs text-muted">적은 글과 분석한 숫자를 외부 AI(Claude)로 보내요. 사람 이름이나 연락처는 적지 말아 주세요.</p>
      </form>
    </div>
  )
}
