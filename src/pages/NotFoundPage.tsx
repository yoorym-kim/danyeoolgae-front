import { Link } from 'react-router-dom'
import HomeScene from '../components/common/HomeScene'
import { ROUTES } from '../constants'

export default function NotFoundPage() {
  return (
    <main className="mx-auto max-w-md space-y-6 p-6 pt-12 text-center">
      <HomeScene className="mx-auto w-full max-w-80" />
      <h1 className="title">페이지를 찾을 수 없어요</h1>
      <p className="text-muted">주소가 잘못됐거나 없어진 화면이에요.</p>
      <Link to={ROUTES.home} className="btn w-full">홈으로</Link>
    </main>
  )
}
