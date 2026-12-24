import { useState } from 'react'
import DataPolicy from '../components/account/DataPolicy'
import Nickname from '../components/account/Nickname'
import NotificationSettings from '../components/account/NotificationSettings'
import Suggest from '../components/account/Suggest'
import TermsModal from '../components/account/TermsModal'
import Withdraw from '../components/account/Withdraw'
import { useMe } from '../hooks/useMe'

export default function AccountPage() {
  const { data } = useMe()
  const [terms, setTerms] = useState(false)
  return (
    <main className="mx-auto max-w-md space-y-5 p-5 lg:max-w-lg lg:p-6">
      <h1 className="title">내 계정</h1>
      {data?.nickname && <Nickname nickname={data.nickname} />}
      <NotificationSettings />
      <section className="card space-y-3 p-5">
        <h2 className="heading">영상과 개인정보 보관</h2>
        <DataPolicy />
        <button type="button" onClick={() => setTerms(true)} className="link min-h-11 text-sm">이용약관 보기</button>
        {terms && <TermsModal onClose={() => setTerms(false)} />}
      </section>
      <Suggest />
      {data && <Withdraw hasPassword={data.hasPassword !== false} />}
    </main>
  )
}
