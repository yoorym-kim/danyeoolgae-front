import { Link } from 'react-router-dom'
import LogoutButton from '../components/account/LogoutButton'
import Icon from '../components/common/Icon'
import { MORE_GROUPS } from '../utils/layout'

const item = 'card card-link flex w-full items-center gap-3 px-5 py-4 text-left font-medium'

export default function MorePage() {
  return (
    <main className="mx-auto max-w-md space-y-5 p-5 lg:max-w-lg lg:p-6">
      <h1 className="title">더보기</h1>
      <div className="divide-y divide-edge/40">
        {MORE_GROUPS.map((group, i) => (
          <ul key={group[0].to} className="space-y-3 py-6 first:pt-0 last:pb-0">
            {group.map((m) => <li key={m.to}><Link to={m.to} className={item}><Icon name={m.icon} />{m.label}</Link></li>)}
            {i === MORE_GROUPS.length - 1 && <li><LogoutButton className={item} /></li>}
          </ul>
        ))}
      </div>
    </main>
  )
}
