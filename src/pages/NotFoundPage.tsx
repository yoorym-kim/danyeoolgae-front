import { Link } from 'react-router-dom'
import WaitingDog from '../components/common/WaitingDog'
import { ROUTES } from '../constants'

export default function NotFoundPage() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-6 pt-12 text-center">
      <WaitingDog className="rounded-4xl bg-mint" />
      <h1 className="title">페이지를 찾을 수 없어요</h1>
      <p className="text-mauve">주소가 잘못됐거나 없어진 화면이에요.</p>
      <Link to={ROUTES.home} className="btn w-full">홈으로</Link>
    </main>
  )
}
