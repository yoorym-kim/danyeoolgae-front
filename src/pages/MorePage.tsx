import { Link } from 'react-router-dom'
import Icon from '../components/common/Icon'
import { useConfirmedLogout } from '../hooks/useConfirmedLogout'
import { MORE } from '../utils/layout'

const item = 'card card-link flex w-full items-center gap-3 px-5 py-4 text-left font-medium'

export default function MorePage() {
  const logout = useConfirmedLogout()
  return (
    <main className="mx-auto max-w-md space-y-5 p-5 lg:max-w-lg lg:p-6">
      <h1 className="title">더보기</h1>
      {MORE.map((m) => (
        <Link key={m.to} to={m.to} className={item}><Icon name={m.icon} />{m.label}</Link>
      ))}
      <button type="button" onClick={logout} className={item}>
        <Icon name="logout" />로그아웃
      </button>
    </main>
  )
}
