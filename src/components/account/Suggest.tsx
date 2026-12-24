import { useState, type FormEvent } from 'react'
import { CONTACT_EMAIL } from '../../constants'
import { useSendFeedback } from '../../hooks/useMe'
import Character from '../common/Character'
import Modal from '../common/Modal'

/** 개발자에게 남기는 말. 보낸 사람과 함께 서버에 저장한다. */
export default function Suggest() {
  const { mutate, isPending, error, reset } = useSendFeedback()
  const [step, setStep] = useState<'closed' | 'writing' | 'sent'>('closed')
  const [text, setText] = useState('')
  const close = () => {
    if (isPending) return
    reset()
    setStep('closed')
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim() || isPending) return
    mutate(text.trim(), { onSuccess: () => { setText(''); setStep('sent') } })
  }
  return (
    <section className="card flex items-center gap-4 bg-apricot/60 p-5">
      <div className="min-w-0 flex-1 space-y-3">
        <h2 className="heading">개발자에게 한 마디 !</h2>
        <p className="text-sm">불편했던 점이나 있으면 좋겠는 기능을 편하게 들려주세요.</p>
        <button type="button" onClick={() => setStep('writing')} className="btn-small">건의하기</button>
      </div>
      <Character name="letter" className="w-24 shrink-0" />
      {step === 'writing' && (
        <Modal title="개발자에게 한 마디 !" onClose={close}>
          <div className="space-y-2 text-sm leading-relaxed">
            <p className="font-semibold">안녕하세요! 『다녀올개!』개발자, 서울이 언니예요🐾</p>
            <p>저도 귀여운 갈색 푸들, ‘서울이’와 함께 살고 있어요. 서울이를 집에 혼자 두고 나온 날, 걱정되는 마음을 알아서 『다녀올개!』를 만들었어요. 써 보면서 느낀 점을 들려주시면 하나씩 읽고 고쳐 볼게요. :)</p>
          </div>
          <form onSubmit={submit} className="space-y-4">
            <label className="block text-sm font-medium">
              하고 싶은 말
              <textarea rows={5} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder="예: 우리 아이는 소파 밑을 좋아하는데 구역 이름을 더 길게 쓰고 싶어요" className="field mt-2.5 py-3" />
            </label>
            {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
            <div className="flex gap-4">
              <button type="button" onClick={close} disabled={isPending} className="btn-line flex-1">닫기</button>
              <button type="submit" disabled={isPending || !text.trim()} className="btn flex-1">{isPending ? '전송 중…' : '전송하기'}</button>
            </div>
          </form>
          <p className="text-xs text-muted">메일로 직접 보내주셔도 좋아요! <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold underline underline-offset-2 select-all">{CONTACT_EMAIL}</a></p>
        </Modal>
      )}
      {step === 'sent' && (
        <Modal title="말씀이 서울이 언니에게 전해졌어요!" onClose={close}>
          <div className="flex items-center gap-4">
            <Character name="letter" className="w-20" />
            <p className="text-sm leading-relaxed">보내 주신 피드백과 응원은 『다녀올개!』를 고쳐 가는 데 큰 힘이 돼요. 소중히 읽어 볼게요. 고마워요!</p>
          </div>
          <button type="button" onClick={close} className="btn w-full">확인</button>
        </Modal>
      )}
    </section>
  )
}
