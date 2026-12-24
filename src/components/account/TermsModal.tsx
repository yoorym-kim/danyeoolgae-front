import Modal from '../common/Modal'
import TermsText from './TermsText'

interface Props {
  onClose: () => void
  /** 있으면 창 안에서 바로 동의할 수 있다 */
  onAgree?: () => void
}

export default function TermsModal({ onClose, onAgree }: Props) {
  return (
    <Modal title="이용약관" onClose={onClose}>
      <TermsText />
      <div className="flex gap-4">
        <button type="button" onClick={onClose} className="btn-line flex-1">닫기</button>
        {onAgree && <button type="button" onClick={onAgree} className="btn flex-1">동의하기</button>}
      </div>
    </Modal>
  )
}
