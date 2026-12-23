import Modal from '../common/Modal'
import DataPolicy from './DataPolicy'

interface Props {
  onClose: () => void
  /** 있으면 창 안에서 바로 동의할 수 있다 */
  onAgree?: () => void
}

export default function TermsModal({ onClose, onAgree }: Props) {
  return (
    <Modal title="이용약관" onClose={onClose}>
      <section className="space-y-2">
        <h3 className="font-semibold">서비스 이용</h3>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>직접 찍었거나 올려도 되는 영상만 올려 주세요.</li>
          <li>불안지수는 아이의 평소와 비교한 참고 지표예요. 진단이 아니며, 걱정되는 모습이 보이면 전문가와 상의해 주세요.</li>
          <li>영상이 어둡거나 아이가 화면 밖에 있으면 결과가 실제와 다를 수 있어요.</li>
        </ul>
      </section>
      <section className="space-y-2">
        <h3 className="font-semibold">영상과 개인정보</h3>
        <DataPolicy />
      </section>
      <div className="flex gap-4">
        <button type="button" onClick={onClose} className="btn-line flex-1">닫기</button>
        {onAgree && <button type="button" onClick={onAgree} className="btn flex-1">동의하기</button>}
      </div>
    </Modal>
  )
}
