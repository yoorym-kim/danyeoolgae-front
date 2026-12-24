import DataPolicy from '../components/account/DataPolicy'
import NotificationSettings from '../components/account/NotificationSettings'
import Withdraw from '../components/account/Withdraw'
import { useMe } from '../hooks/useMe'

export default function AccountPage() {
  const { data } = useMe()
  return (
    <main className="mx-auto max-w-md space-y-5 p-5 lg:max-w-lg lg:p-6">
      <h1 className="title">내 계정</h1>
      {data?.nickname && (
        <section className="card p-5">
          <h2 className="text-sm text-muted">닉네임</h2>
          <p className="font-semibold">{data.nickname}</p>
        </section>
      )}
      <NotificationSettings />
      <section className="card space-y-3 p-5">
        <h2 className="heading">영상과 개인정보 보관</h2>
        <DataPolicy />
      </section>
      {data && <Withdraw hasPassword={data.hasPassword !== false} />}
    </main>
  )
}
