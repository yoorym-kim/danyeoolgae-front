import { useState } from 'react'
import { useUpdateMe } from '../../hooks/useMe'
import Modal from '../common/Modal'
import NicknameForm from '../onboarding/NicknameForm'

export default function Nickname({ nickname }: { nickname: string }) {
  const update = useUpdateMe()
  const [editing, setEditing] = useState(false)
  const close = () => {
    update.reset()
    setEditing(false)
  }
  return (
    <section className="card flex items-center justify-between gap-4 p-5">
      <div className="min-w-0">
        <h2 className="text-sm text-muted">닉네임</h2>
        <p className="font-semibold break-all">{nickname}</p>
      </div>
      <button type="button" onClick={() => setEditing(true)} aria-label="닉네임 수정" className="btn-small shrink-0">수정</button>
      {editing && (
        <Modal title="어떻게 불러드릴까요?" onClose={close}>
          <NicknameForm initial={nickname} submitLabel="저장하기" isPending={update.isPending} error={update.error?.message} onSubmit={(value) => update.mutate(value, { onSuccess: close })} onCancel={close} />
        </Modal>
      )}
    </section>
  )
}
