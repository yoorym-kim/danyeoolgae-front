import { useParams } from 'react-router-dom'
import TrendCharts from '../components/report/TrendCharts'
import { useSharedView } from '../hooks/useShare'
import { ApiError } from '../lib/api/client'
import { fill } from '../utils/progress'
import { shareErrorText, weekKeys } from '../utils/share'

function Shared({ token }: { token: string }) {
  const { data, error } = useSharedView(token)
  if (error) {
    return <p role="alert" className="text-gray-700">{shareErrorText(error instanceof ApiError ? error.code : '')}</p>
  }
  if (!data) return <p className="text-gray-500">불러오는 중…</p>
  return (
    <>
      <p className="text-gray-600">
        {data.pet.name} · {data.period.from} ~ {data.period.to}
      </p>
      <TrendCharts rows={fill(weekKeys(data.period.from, data.period.to), data.trend)} period="그 주의 월요일" />
      <p role="note" className="border-t border-gray-200 pt-3 text-xs text-gray-600">{data.disclaimer}</p>
    </>
  )
}

/** 로그인 없이 열리는 공유 화면. */
export default function SharedPage() {
  const { token = '' } = useParams()
  return (
    <main className="mx-auto max-w-md lg:max-w-[1100px] space-y-4 p-6">
      {/* 주소에 토큰이 있으므로 다른 곳으로 주소가 전달되지 않게 하고 검색에 남기지 않는다. */}
      <meta name="referrer" content="no-referrer" />
      <meta name="robots" content="noindex" />
      <h1 className="text-2xl font-bold">다녀올개! 공유 리포트</h1>
      <Shared key={token} token={token} />
    </main>
  )
}
