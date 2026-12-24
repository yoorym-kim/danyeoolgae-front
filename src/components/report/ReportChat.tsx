import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import face from '../../assets/characters/face-beagle.webp'
import { useChat, useCorrections, useSaveCorrections } from '../../hooks/useCorrections'
import { useCreateNarrative, useNarrative } from '../../hooks/useNarrative'
import type { ChatTurn, Correction } from '../../types/correction'
import { MAX_CORRECTIONS, MAX_HISTORY, MAX_MESSAGE, mergeCorrections, resultText, THANKS } from '../../utils/corrections'
import Icon from '../common/Icon'
import Section from '../common/Section'
import CorrectionList from './CorrectionList'

const QUESTIONS = ['왜 이런 점수가 나왔어요?', '지난 외출과 뭐가 달라요?']
const NOTE = 'AI가 이 리포트의 숫자를 문장으로 옮긴 설명이에요. 숫자가 다르게 읽히면 리포트의 값을 봐 주세요.'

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

function Bubble({ mine = false, children }: { mine?: boolean; children: ReactNode }) {
  return (
    <p className={`w-fit max-w-[88%] px-4 py-2.5 text-[0.9375rem] leading-relaxed break-words whitespace-pre-wrap ${mine ? 'ml-auto rounded-3xl rounded-br-lg bg-violet-deep text-white' : 'rounded-3xl rounded-bl-lg bg-lilac'}`}>
      <span className="sr-only">{mine ? '나: ' : 'AI: '}</span>{children}
    </p>
  )
}

const Waiting = ({ children }: { children: ReactNode }) => <p role="status" className="w-fit animate-pulse rounded-3xl rounded-bl-lg bg-lilac px-4 py-2.5 text-sm text-muted">{children}</p>

/**
 * 화면 구석의 단추로 여는 대화창. 쉬운 설명을 듣고, 이어서 이야기하며 분석을 고친다.
 * 접어도 대화가 남도록 숨기기만 하고, 저장하지 않으므로 리포트를 벗어나면 사라진다. 기능이 꺼져 있으면 단추도 없다.
 */
export default function ReportChat({ sessionId, petId }: Pick<Props, 'sessionId' | 'petId'>) {
  const [open, setOpen] = useState(false)
  const [turns, setTurns] = useState<Turn[]>([])
  const [text, setText] = useState('')
  const story = useNarrative(sessionId, petId).data
  const tell = useCreateNarrative(sessionId, petId)
  const corrections = useCorrections(sessionId, petId).data
  const chat = useChat(sessionId, petId)
  const panel = useRef<HTMLElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const canChat = !!corrections?.chatAvailable

  useEffect(() => {
    if (!open) return
    panel.current?.focus()
    // 누른 단추가 사라지면 초점이 대화창 밖으로 나가므로 문서 전체에서 듣는다. 위에 뜬 다른 창의 Esc는 그 창이 쓴다.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return
      setOpen(false)
      opener.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])
  useEffect(() => {
    if (turns.length) log.current?.scrollTo({ top: log.current.scrollHeight })
  }, [turns, chat.isPending])

  if (!canChat && !story?.available && !story?.text) return null

  const close = () => {
    setOpen(false)
    opener.current?.focus()
  }
  const send = (raw: string) => {
    const message = raw.trim()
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
  const submit = (e: FormEvent) => {
    e.preventDefault()
    send(text)
  }
  const suggestion = 'min-h-11 rounded-full bg-white px-4 text-sm font-semibold text-violet-deep inset-ring-1 inset-ring-violet/40 hover:bg-lilac'

  return (
    <>
      {story?.text && (
        <div className="hidden print:col-span-2 print:block">
          <Section title="쉬운 설명">
            <p className="leading-relaxed break-words">{story.text}</p>
            <p className="text-xs text-muted">{NOTE}</p>
          </Section>
        </div>
      )}

      <button
        ref={opener}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        className={`fixed right-4 bottom-[calc(7rem+env(safe-area-inset-bottom))] z-9 flex items-center gap-2.5 rounded-full bg-violet-deep py-1.5 pr-5 pl-1.5 font-bold text-white shadow-lg shadow-violet-deep/35 transition-transform hover:-translate-y-0.5 lg:right-8 lg:bottom-8 print:hidden ${open ? 'invisible' : ''}`}
      >
        <img src={face} alt="" className="size-12 rounded-full bg-lilac object-cover" />
        AI에게 묻기
      </button>

      <section
        ref={panel}
        role="dialog"
        aria-label="AI 도우미"
        tabIndex={-1}
        hidden={!open}
        className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-20 flex h-[min(42rem,calc(100dvh-4.5rem))] flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-2xl shadow-ink/30 outline-none [&[hidden]]:hidden sm:left-auto sm:w-104 lg:right-8 lg:bottom-8 print:hidden"
      >
        <header className="flex items-center gap-3 bg-violet-deep py-3 pr-2 pl-4 text-white">
          <img src={face} alt="" className="size-10 rounded-full bg-lilac object-cover" />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg leading-tight">AI 도우미</h2>
            <p className="text-xs text-white/85">이 리포트를 함께 봐 드려요</p>
          </div>
          <button type="button" onClick={close} aria-label="대화창 닫기" className="flex size-11 items-center justify-center rounded-full hover:bg-white/15"><Icon name="close" /></button>
        </header>

        <div ref={log} role="log" aria-label="AI와 나눈 대화" className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4">
          <Bubble>{canChat ? '안녕하세요! 이 리포트를 쉽게 풀어 드릴게요. 실제와 다르게 분석한 곳이 있으면 ‘10분쯤에는 물을 마시러 갔어요’처럼 알려 주세요. 함께 고쳐 볼게요.' : '안녕하세요! 이 리포트를 쉽게 풀어 드릴게요.'}</Bubble>
          {story?.text ? (
            <>
              <Bubble>{story.text}</Bubble>
              <p className="px-1 text-xs text-muted">{NOTE}</p>
            </>
          ) : tell.isPending && <Waiting>설명을 쓰고 있어요. 몇 초쯤 걸려요…</Waiting>}
          {tell.error && <p role="alert" className="text-sm text-danger">{tell.error.message}</p>}
          <div className="flex flex-wrap gap-2 empty:hidden">
            {story?.available && !story.text && !tell.isPending && <button type="button" onClick={() => tell.mutate()} className={suggestion}>쉬운 설명 보기</button>}
            {canChat && !turns.length && QUESTIONS.map((q) => <button key={q} type="button" onClick={() => send(q)} className={suggestion}>{q}</button>)}
          </div>
          {turns.map((t) => (
            <div key={t.id} className="space-y-2.5">
              <Bubble mine={t.role === 'USER'}>{t.text}</Bubble>
              {t.proposal && <Proposal sessionId={sessionId} petId={petId} items={corrections?.items ?? []} proposal={t.proposal} />}
            </div>
          ))}
          {chat.isPending && <Waiting>답을 쓰고 있어요…</Waiting>}
        </div>

        <footer className="space-y-2 border-t border-line p-3">
          {canChat && (
            <form onSubmit={submit} className="flex items-end gap-2">
              <textarea
                rows={1}
                maxLength={MAX_MESSAGE}
                value={text}
                aria-label="AI에게 할 말"
                placeholder="궁금한 점이나 실제 모습을 적어 주세요"
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) submit(e)
                }}
                className="field field-sizing-content max-h-28 min-w-0 flex-1 resize-none"
              />
              <button type="submit" disabled={!text.trim() || chat.isPending} className="btn shrink-0 px-5">보내기</button>
            </form>
          )}
          {chat.error && <p role="alert" className="text-sm text-danger">{chat.error.message}</p>}
          <p className="px-1 text-xs text-muted">분석한 {canChat ? '숫자와 적은 글을' : '숫자를'} 외부 AI(Claude)로 보내요. 영상과 아이 이름은 보내지 않아요.{canChat && ' 사람 이름이나 연락처는 적지 말아 주세요.'}</p>
        </footer>
      </section>
    </>
  )
}
