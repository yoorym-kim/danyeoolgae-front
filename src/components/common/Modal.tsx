import { useEffect, useId, useRef, type ReactNode } from 'react'

interface Props {
  title: ReactNode
  onClose: () => void
  children: ReactNode
}

/** 열려 있는 동안에만 그린다. 초점 가두기, Esc, 뒤쪽 막기는 브라우저의 dialog가 맡는다. */
export default function Modal({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="modal space-y-4"
      // 저장 중에 닫히지 않게 닫을지는 부모가 정한다.
      onCancel={(e) => {
        // 안쪽 파일 선택 창을 취소한 이벤트도 여기까지 올라온다.
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        onClose()
      }}
    >
      <h2 id={titleId} className="font-display text-xl">{title}</h2>
      {children}
    </dialog>
  )
}
