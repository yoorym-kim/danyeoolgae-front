import { useState } from 'react'
import { useIsOwner } from '../../hooks/useHousehold'
import Icon from '../common/Icon'
import Modal from '../common/Modal'
import ShareLinks from './ShareLinks'

interface Props {
  sessionId: number
  petId: number
  petName: string
  /** "2026-12-24" */
  day: string
}

/** 외출 리포트 하나를 PDF나 링크로 내보낸다. */
export default function ShareReport({ sessionId, petId, petName, day }: Props) {
  const owner = useIsOwner()
  const [open, setOpen] = useState(false)

  const print = () => {
    setOpen(false)
    // 저장할 파일 이름은 화면 제목을 따른다. 창이 닫힌 다음에 인쇄해야 종이에 함께 찍히지 않는다.
    const title = document.title
    document.title = `${petName} 외출 리포트 ${day}`
    addEventListener('afterprint', () => { document.title = title }, { once: true })
    setTimeout(() => window.print(), 100)
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-small gap-1.5"><Icon name="share" className="size-4.5" />공유</button>
      {open && (
        <Modal title="리포트 공유하기" onClose={() => setOpen(false)}>
          <div className="space-y-2">
            <button type="button" onClick={print} className="btn-soft w-full">PDF로 저장하기</button>
            <p className="text-xs text-muted">인쇄 창에서 프린터 대신 ‘PDF로 저장’을 골라 주세요. 영상과 캡처는 빼고 하얀 바탕으로 저장해요.</p>
          </div>
          {owner ? (
            <ShareLinks
              target={{ sessionId, petId }}
              hint="링크를 만들어 카카오톡 등으로 보낼 수 있어요. 받은 사람은 로그인 없이 이 외출의 리포트를 보고, 영상과 캡처는 보이지 않아요."
              message={`${petName}의 ${day} 외출 리포트예요.`}
              className="border-t border-line pt-5"
            />
          ) : (
            <p className="text-sm text-muted">링크 공유는 우리집 소유자만 할 수 있어요.</p>
          )}
          <button type="button" onClick={() => setOpen(false)} className="btn-line w-full">닫기</button>
        </Modal>
      )}
    </>
  )
}
