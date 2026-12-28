import { useParams } from 'react-router-dom'
import Logo from '../components/common/Logo'
import PetTag from '../components/pets/PetTag'
import TrendCharts from '../components/report/TrendCharts'
import ClipCard from '../components/share/ClipCard'
import ClipGrid from '../components/share/ClipGrid'
import SharedOuting from '../components/share/SharedOuting'
import SummaryText from '../components/share/SummaryText'
import Section from '../components/common/Section'
import { useSharedView } from '../hooks/useShare'
import { ApiError } from '../lib/api/client'
import { fill } from '../utils/progress'
import { shareErrorText, weekKeys } from '../utils/share'
import Loading from '../components/common/Loading'

function Shared({ token }: { token: string }) {
  const { data, error } = useSharedView(token)
  if (error) {
    return <p role="alert" className="text-ink">{shareErrorText(error instanceof ApiError ? error.code : '')}</p>
  }
  if (!data) return <Loading />
  return (
    <>
      <h1 className="title">{data.outing ? '외출 리포트' : '기간 리포트'}</h1>
      <p className="flex flex-wrap items-center gap-2 text-muted">
        <PetTag pet={data.pet} large />
        {data.outing ? data.period.from : `${data.period.from} ~ ${data.period.to}`}
      </p>
      {data.summary && <Section title="요약"><SummaryText text={data.summary} /></Section>}
      {data.outing ? <SharedOuting outing={data.outing} cat={data.pet.species === 'CAT'} /> : <TrendCharts rows={fill(weekKeys(data.period.from, data.period.to), data.trend)} period="그 주의 월요일" />}
      {!!data.clips.length && (
        <ClipGrid hint="보호자가 고른 외출의 한 장면이에요. 시각은 그 외출 영상의 구간이에요.">
          {data.clips.map((c) => <ClipCard key={c.startedAt} clip={c} />)}
        </ClipGrid>
      )}
      <p role="note" className="px-1 text-xs text-muted">{data.disclaimer}</p>
    </>
  )
}

/** 로그인 없이 열리는 공유 화면. */
export default function SharedPage() {
  const { token = '' } = useParams()
  return (
    <main className="mx-auto max-w-md space-y-5 p-5 lg:max-w-[1100px] lg:p-6 print:max-w-none print:space-y-3 print:p-0">
      {/* 주소에 토큰이 있으므로 다른 곳으로 주소가 전달되지 않게 하고 검색에 남기지 않는다. */}
      <meta name="referrer" content="no-referrer" />
      <meta name="robots" content="noindex" />
      <p><Logo small className="h-8" /></p>
      <Shared key={token} token={token} />
    </main>
  )
}
