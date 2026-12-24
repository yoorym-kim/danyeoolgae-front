import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import Loading from '../components/common/Loading'
import Modal from '../components/common/Modal'
import IssuedUrl from '../components/share/IssuedUrl'
import { ROUTES } from '../constants'
import { useChangeRole, useCreateInvite, useHousehold, useRemoveMember } from '../hooks/useHousehold'
import { useMe } from '../hooks/useMe'
import type { Household, Member } from '../types/household'
import { hasOtherOwner, memberName, ROLE_LABEL } from '../utils/invite'
import { utcDateTime } from '../utils/share'

function Invite({ householdId }: { householdId: number }) {
  const { mutate, data, error, isPending } = useCreateInvite()
  return (
    <section className="card space-y-4 p-5">
      <h2 className="heading">우리집 초대하기</h2>
      <p className="text-sm text-muted">링크를 받은 한 사람이 72시간 안에 참여할 수 있어요. 새로 만들면 앞서 만든 링크는 쓸 수 없어요.</p>
      <p className="text-sm text-muted">이미 아이나 장소를 등록한 계정은 참여할 수 없어요. 두 집의 기록이 섞이지 않게 새 계정으로 참여해 달라고 알려 주세요.</p>
      <button type="button" onClick={() => mutate(householdId)} disabled={isPending} className="btn w-full">{isPending ? '만드는 중…' : '초대 링크 만들기'}</button>
      {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
      {data && (
        <>
          <IssuedUrl key={data.inviteUrl} url={data.inviteUrl} label="초대 주소" message="다녀올개!에서 우리집 반려동물을 함께 봐요." />
          <p className="text-sm text-muted">{utcDateTime(data.expiresAt)}까지 쓸 수 있어요.</p>
        </>
      )}
    </section>
  )
}

function Family({ data, myId }: { data: Household; myId: number }) {
  const { householdId, members } = data
  const navigate = useNavigate()
  const qc = useQueryClient()
  const change = useChangeRole(householdId)
  const remove = useRemoveMember(householdId)
  const [removing, setRemoving] = useState<Member>()
  const owner = members.some((m) => m.userId === myId && m.role === 'OWNER')
  const leaving = removing?.userId === myId
  const close = () => {
    if (remove.isPending) return
    remove.reset()
    setRemoving(undefined)
  }
  const confirm = () =>
    remove.mutate(removing!.userId, {
      onSuccess: () => {
        setRemoving(undefined)
        if (!leaving) return
        // 떠난 집의 기록이 화면에 남지 않게 모두 비운다.
        navigate(ROUTES.home, { replace: true })
        void qc.resetQueries()
      },
    })

  return (
    <>
      <section className="card space-y-4 p-5">
        <h2 className="heading">함께하는 분들</h2>
        <ul className="divide-y divide-line">
          {members.map((m) => (
            <li key={m.userId} className="space-y-3 py-4 first:pt-0 last:pb-0">
              <p className="flex items-center justify-between gap-3">
                <span className="font-semibold break-all">{memberName(m)}{m.userId === myId && ' (나)'}</span>
                <span className="shrink-0 text-sm text-muted">{ROLE_LABEL[m.role]}</span>
              </p>
              {owner && m.userId !== myId && (
                <div className="flex gap-3">
                  <button type="button" disabled={change.isPending} onClick={() => change.mutate({ userId: m.userId, role: m.role === 'OWNER' ? 'MEMBER' : 'OWNER' })} className="btn-small flex-1">
                    {m.role === 'OWNER' ? '구성원으로 바꾸기' : '소유자로 바꾸기'}<span className="sr-only">: {memberName(m)}</span>
                  </button>
                  <button type="button" onClick={() => setRemoving(m)} className="btn-small flex-1 text-danger">내보내기<span className="sr-only">: {memberName(m)}</span></button>
                </div>
              )}
              {m.userId === myId && hasOtherOwner(members, myId) && (
                <button type="button" onClick={() => setRemoving(m)} className="btn-small text-danger">우리집에서 나가기</button>
              )}
            </li>
          ))}
        </ul>
        {change.error && <p role="alert" className="text-sm text-danger">{change.error.message}</p>}
        <p className="text-sm text-muted">모두 아이의 기록을 보고 영상을 올릴 수 있어요. 아이 삭제, 공유 링크, 초대는 소유자만 할 수 있어요.</p>
      </section>
      {owner && <Invite householdId={householdId} />}
      {removing && (
        <Modal title={leaving ? '우리집에서 나갈까요?' : '이분을 내보낼까요?'} onClose={close}>
          {!leaving && <p className="font-semibold break-all">{memberName(removing)}</p>}
          <ul className="list-disc space-y-1 pl-5 text-sm">
            <li>{leaving ? '더 이상 이 집의 반려동물과 기록을 볼 수 없어요.' : '더 이상 우리집 반려동물과 기록을 볼 수 없어요.'}</li>
            <li>지금까지 올린 영상과 기록은 이 집에 남아요.</li>
            <li>다시 함께하려면 새로 초대해야 해요.</li>
          </ul>
          {remove.error && <p role="alert" className="text-sm text-danger">{remove.error.message}</p>}
          <div className="flex gap-4">
            <button type="button" onClick={close} disabled={remove.isPending} className="btn-line flex-1">취소</button>
            <button type="button" onClick={confirm} disabled={remove.isPending} className="btn-danger flex-1">{leaving ? '나가기' : '내보내기'}</button>
          </div>
        </Modal>
      )}
    </>
  )
}

export default function FamilyPage() {
  const household = useHousehold()
  const me = useMe()
  const error = household.error ?? me.error
  return (
    <main className="mx-auto max-w-md space-y-5 p-5 lg:max-w-lg lg:p-6">
      <h1 className="title">우리집</h1>
      {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
      {household.data && me.data ? <Family data={household.data} myId={me.data.userId} /> : !error && <Loading />}
    </main>
  )
}
