import { useState } from 'react'
import { CONTACT_EMAIL } from '../../constants'
import Character from '../common/Character'
import Modal from '../common/Modal'

const mailto = (text: string) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('[다녀올개!] 서울이 언니에게')}&body=${encodeURIComponent(text)}`

/** 만든 사람에게 건의를 보낸다. 쓰던 메일 앱을 열 뿐 서버에는 저장하지 않는다. */
export default function Suggest() {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  return (
    <section className="card flex items-center gap-4 bg-apricot/60 p-5">
      <div className="min-w-0 flex-1 space-y-3">
        <h2 className="heading">서울이 언니에게 한마디</h2>
        <p className="text-sm">불편했던 점이나 있으면 좋겠는 기능을 편하게 들려주세요.</p>
        <button type="button" onClick={() => setOpen(true)} className="btn-small">건의하기</button>
      </div>
      <Character name="wave" className="w-20 shrink-0" />
      {open && (
        <Modal title="안녕하세요, 서울이 언니예요!" onClose={() => setOpen(false)}>
          <p className="text-sm">저도 반려동물과 함께 살아요. 집에 혼자 두고 나온 날의 마음을 알아서 다녀올개!를 만들었어요. 써 보면서 느낀 점을 들려주시면 하나씩 읽고 고쳐 볼게요.</p>
          <label className="block text-sm font-medium">
            하고 싶은 말
            <textarea rows={5} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder="예: 우리 아이는 소파 밑을 좋아하는데 구역 이름을 더 길게 쓰고 싶어요" className="field mt-2.5 py-3" />
          </label>
          <div className="flex gap-4">
            <button type="button" onClick={() => setOpen(false)} className="btn-line flex-1">닫기</button>
            <a href={mailto(text)} className="btn flex-1">메일로 보내기</a>
          </div>
          <p className="text-xs text-muted">쓰시는 메일 앱이 열려요. 열리지 않으면 <b className="select-all">{CONTACT_EMAIL}</b>으로 보내 주세요.</p>
        </Modal>
      )}
    </section>
  )
}
