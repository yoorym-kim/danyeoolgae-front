import { useAuthOptions } from '../../hooks/useAuthOptions'
import type { Me } from '../../types/auth'
import ChangePassword from './ChangePassword'

/** 가입한 이메일과 로그인 방법. 비밀번호는 이메일로 가입했고 서버가 메일을 보낼 수 있을 때만 바꾼다. */
export default function LoginInfo({ me }: { me: Me }) {
  const canMail = !!useAuthOptions().data?.emailVerification
  const kakao = me.loginType === 'KAKAO'
  return (
    <section className="card space-y-4 p-5">
      <h2 className="heading">로그인 정보</h2>
      <dl className="space-y-4">
        <div>
          <dt className="text-sm text-muted">이메일</dt>
          <dd className="font-semibold break-all">{me.email ?? '카카오에서 받은 이메일이 없어요'}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">로그인 방법</dt>
          <dd className="font-semibold">{kakao ? '카카오 로그인' : '이메일과 비밀번호'}</dd>
        </div>
      </dl>
      {!kakao && me.email && canMail && <ChangePassword email={me.email} />}
    </section>
  )
}
