import { useState } from 'react'
import Icon from './Icon'
import Modal from './Modal'

/** 확장 예정인 실시간 모드의 자리. 누르면 준비 중이라고 알린다. */
export default function LiveMode() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-line mt-7 w-full gap-2">
        <Icon name="camera" className="size-4.5" />
        실시간으로 보기 (준비 중)
      </button>
      {open && (
        <Modal title="실시간 모드는 준비 중이에요" onClose={() => setOpen(false)}>
          <p className="text-sm">외출하는 동안 카메라 영상을 바로 분석하는 기능이에요. 지금은 녹화한 영상을 올려 주세요.</p>
          <button type="button" onClick={() => setOpen(false)} className="btn-soft w-full">확인</button>
        </Modal>
      )}
    </>
  )
}
