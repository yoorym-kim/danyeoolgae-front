import { useState } from 'react'
import { useMe, useUpdateMe } from '../../hooks/useMe'
import NicknameForm from '../onboarding/NicknameForm'
import Icon from './Icon'
import Modal from './Modal'

/** 홈의 인사말. 이름은 여기에서 바꿀 수 있다. */
export default function Greeting() {
  const { data } = useMe()
  const update = useUpdateMe()
  const [editing, setEditing] = useState(false)
  if (!data?.nickname) return <h1 className="font-display text-2xl lg:text-4xl">안녕하세요!</h1>
  return (
    <div className="flex items-start gap-1">
      <h1 className="font-display text-2xl leading-snug lg:text-4xl">
        안녕하세요 <span className="mark">{data.nickname}</span>님!
      </h1>
      <button type="button" onClick={() => setEditing(true)} aria-label="내 이름 바꾸기" className="flex size-11 shrink-0 items-center justify-center text-muted hover:text-ink">
        <Icon name="edit" className="size-4.5" />
      </button>
      {editing && (
        <Modal title="어떻게 불러드릴까요?" onClose={() => setEditing(false)}>
          <NicknameForm initial={data.nickname} submitLabel="저장하기" isPending={update.isPending} error={update.error?.message} onSubmit={(nickname) => update.mutate(nickname, { onSuccess: () => setEditing(false) })} onCancel={() => setEditing(false)} />
        </Modal>
      )}
    </div>
  )
}
