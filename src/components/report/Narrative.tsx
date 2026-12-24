import { useCreateNarrative, useNarrative } from '../../hooks/useNarrative'
import Loading from '../common/Loading'
import Section from '../common/Section'

/** 지표를 쉬운 문장으로 옮긴 설명. 누를 때만 만들고, 기능이 꺼져 있으면 자리를 차지하지 않는다. */
export default function Narrative({ sessionId, petId }: { sessionId: number; petId?: number }) {
  const { data } = useNarrative(sessionId, petId)
  const create = useCreateNarrative(sessionId, petId)
  if (!data || (!data.available && !data.text)) return null

  return (
    <Section title="쉬운 설명" className="lg:col-span-2 print:col-span-2">
      {data.text ? (
        <>
          <p className="leading-relaxed break-words">{data.text}</p>
          <p className="text-xs text-muted">AI가 이 리포트의 숫자를 문장으로 옮긴 설명이에요. 숫자가 다르게 읽히면 리포트의 값을 봐 주세요.</p>
        </>
      ) : create.isPending ? (
        <div role="status" className="space-y-2 text-sm text-muted">
          <Loading />
          <p>설명을 쓰고 있어요. 몇 초쯤 걸려요.</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted">이 리포트를 서너 문장으로 풀어 드려요. 분석한 숫자만 외부 AI(Claude)로 보내고, 영상과 아이 이름은 보내지 않아요.</p>
          {create.error && <p role="alert" className="text-sm text-danger">{create.error.message}</p>}
          <button type="button" onClick={() => create.mutate()} className="btn-line w-full sm:w-auto">쉬운 설명 보기</button>
        </>
      )}
    </Section>
  )
}
