import { useState } from 'react'
import { useIsOwner } from '../../hooks/useHousehold'
import { useDeletePet } from '../../hooks/usePets'
import type { PetProfile } from '../../types/pet'
import Icon from '../common/Icon'
import Modal from '../common/Modal'
import PetTag from './PetTag'

/** 삭제 단추와, 무엇이 남고 무엇이 안 되는지 알리는 확인 창. 소유자에게만 보인다. */
export default function DeletePet({ pet, className, onDeleted }: { pet: PetProfile; className: string; onDeleted?: () => void }) {
  const [open, setOpen] = useState(false)
  const { mutate, isPending, error, reset } = useDeletePet()
  const owner = useIsOwner()
  if (!owner) return null
  const close = () => {
    if (isPending) return
    reset()
    setOpen(false)
  }
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        <Icon name="trash" className="mr-1.5 size-5" />
        삭제<span className="sr-only">: {pet.name}</span>
      </button>
      {open && (
        <Modal title="아이 정보를 삭제할까요?" onClose={close}>
          <PetTag pet={pet} large />
          <ul className="list-disc space-y-1 pl-5 text-sm">
            <li>지금까지 만든 리포트와 외출 기록은 이름, 사진과 함께 그대로 남아요.</li>
            <li>더 이상 이 아이의 새 기록을 올리거나 추세를 볼 수 없어요.</li>
            <li className="font-bold">삭제한 뒤에는 되돌릴 수 없어요.</li>
          </ul>
          {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
          <div className="flex gap-4">
            <button type="button" onClick={close} disabled={isPending} className="btn-line flex-1">취소</button>
            <button type="button" onClick={() => mutate(pet.petId, { onSuccess: () => { setOpen(false); onDeleted?.() } })} disabled={isPending} className="btn-danger flex-1">
              {isPending ? '삭제 중…' : '삭제하기'}
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
