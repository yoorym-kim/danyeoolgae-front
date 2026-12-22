import { Link } from 'react-router-dom'
import { ROUTES } from '../constants'

export default function NotFoundPage() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-bold">페이지를 찾을 수 없어요</h1>
      <p className="text-gray-600">주소가 잘못됐거나 없어진 화면이에요.</p>
      <Link to={ROUTES.home} className="block rounded-lg bg-amber-500 py-2 text-center font-semibold text-white">홈으로</Link>
    </main>
  )
}
