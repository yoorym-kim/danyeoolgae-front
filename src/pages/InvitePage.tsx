import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AuthLayout from '../components/common/AuthLayout'
import Loading from '../components/common/Loading'
import NicknameForm from '../components/onboarding/NicknameForm'
import { ROUTES } from '../constants'
import { useAcceptInvite, useInvite } from '../hooks/useHousehold'
import { ME_KEY, useMe, useUpdateMe } from '../hooks/useMe'
import { restoreSession } from '../lib/api/client'
import { savedRefreshToken, useAuthStore } from '../stores/authStore'
import { dropInvite, keepInvite } from '../utils/invite'
import { utcDateTime } from '../utils/share'

/** 로그인한 사람의 참여 단추. 닉네임이 없으면 가족에게 보일 이름부터 정한다. */
function Accept({ token }: { token: string }) {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const me = useMe()
  const accept = useAcceptInvite()
  const update = useUpdateMe()
  const [naming, setNaming] = useState(false)
  useEffect(() => dropInvite(), [])

  const join = () =>
    accept.mutate(token, {
      onSuccess: async () => {
        // 빈 가구에서 받아 둔 값을 버리고 새 가족의 것으로 다시 받는다.
        qc.removeQueries({ predicate: (q) => q.queryKey[0] !== 'invite' && q.queryKey[0] !== ME_KEY[0] })
        await qc.refetchQueries({ queryKey: ME_KEY })
        navigate(ROUTES.home, { replace: true })
      },
    })

  if (me.error) return <p role="alert" className="text-sm text-danger">{me.error.message}</p>
  if (!me.data) return <Loading />
  if (naming) {
    return <NicknameForm initial="" submitLabel="참여하기" isPending={update.isPending || accept.isPending} error={(update.error ?? accept.error)?.message} onSubmit={(name) => update.mutate(name, { onSuccess: join })} onCancel={() => setNaming(false)} />
  }
  return (
    <>
      {accept.error && <p role="alert" className="text-sm text-danger">{accept.error.message}</p>}
      <div className="flex gap-4">
        <Link to={ROUTES.home} replace className="btn-line flex-1">나중에</Link>
        <button type="button" onClick={() => (me.data.nickname ? join() : setNaming(true))} disabled={accept.isPending} className="btn flex-1">{accept.isPending ? '참여 중…' : '참여하기'}</button>
      </div>
    </>
  )
}

function Invitation({ token }: { token: string }) {
  const { data, error } = useInvite(token)
  const accessToken = useAuthStore((s) => s.accessToken)
  const [restoring, setRestoring] = useState(!accessToken && !!savedRefreshToken())
  useEffect(() => {
    if (restoring) restoreSession().finally(() => setRestoring(false))
  }, [restoring])

  if (error) {
    return (
      <>
        <p role="alert" className="text-sm text-danger">{error.message}</p>
        <Link to={ROUTES.home} replace onClick={() => dropInvite()} className="btn w-full">처음 화면으로</Link>
      </>
    )
  }
  if (!data || restoring) return <Loading />
  return (
    <>
      <p>{data.inviter ? <><b className="break-all">{data.inviter}</b>님이 함께 돌보자고 초대했어요.</> : '함께 돌보자는 초대를 받았어요.'}</p>
      <p className="text-sm text-muted">참여하면 같은 아이의 기록을 함께 보고 영상도 올릴 수 있어요. {utcDateTime(data.expiresAt)}까지 쓸 수 있어요.</p>
      {accessToken ? (
        <Accept token={token} />
      ) : (
        <div className="flex gap-4">
          <Link to={ROUTES.signup} onClick={() => keepInvite(token)} className="btn-line flex-1">회원가입</Link>
          <Link to={ROUTES.login} onClick={() => keepInvite(token)} className="btn flex-1">로그인</Link>
        </div>
      )}
    </>
  )
}

/** 가족 초대 링크를 연 화면. 로그인하지 않았으면 로그인이나 가입을 마친 뒤 여기로 돌아온다. */
export default function InvitePage() {
  const { token = '' } = useParams()
  return (
    <AuthLayout title="가족 초대">
      <meta name="robots" content="noindex" />
      <Invitation key={token} token={token} />
    </AuthLayout>
  )
}
