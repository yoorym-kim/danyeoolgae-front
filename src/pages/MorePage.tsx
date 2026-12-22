import { Link } from 'react-router-dom'
import { useConfirmedLogout } from '../hooks/useConfirmedLogout'
import { MORE } from '../utils/layout'

const item = 'block w-full rounded-lg border border-gray-300 px-4 py-3 text-left font-medium'

export default function MorePage() {
  const logout = useConfirmedLogout()
  return (
    <main className="mx-auto max-w-md space-y-3 p-6 lg:max-w-lg">
      <h1 className="text-2xl font-bold">더보기</h1>
      {MORE.map((m) => (
        <Link key={m.to} to={m.to} className={item}>{m.label}</Link>
      ))}
      <button type="button" onClick={logout} className={item}>
        로그아웃
      </button>
    </main>
  )
}
