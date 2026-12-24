import { useState } from 'react'
import DataPolicy from '../components/account/DataPolicy'
import LoginInfo from '../components/account/LoginInfo'
import Nickname from '../components/account/Nickname'
import NotificationSettings from '../components/account/NotificationSettings'
import Suggest from '../components/account/Suggest'
import TermsModal from '../components/account/TermsModal'
import Withdraw from '../components/account/Withdraw'
import Icon from '../components/common/Icon'
import { useMe } from '../hooks/useMe'

export default function AccountPage() {
  const { data } = useMe()
  const [terms, setTerms] = useState(false)
  return (
    <main className="mx-auto max-w-md space-y-5 p-5 lg:max-w-lg lg:p-6">
      <h1 className="title">내 계정</h1>
      {data?.nickname && <Nickname nickname={data.nickname} />}
      {data && <LoginInfo me={data} />}
      <NotificationSettings />
      <details className="card group">
        <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 px-5 [&::-webkit-details-marker]:hidden">
          <h2 className="heading">영상과 개인정보 보관</h2>
          <Icon name="down" className="size-5 transition-transform group-open:rotate-180" />
        </summary>
        <div className="space-y-3 px-5 pb-4">
          <DataPolicy />
          <button type="button" onClick={() => setTerms(true)} className="link min-h-11 text-sm">이용약관 보기</button>
        </div>
      </details>
      {terms && <TermsModal onClose={() => setTerms(false)} />}
      <Suggest />
      {data && <Withdraw hasPassword={data.hasPassword !== false} />}
    </main>
  )
}
