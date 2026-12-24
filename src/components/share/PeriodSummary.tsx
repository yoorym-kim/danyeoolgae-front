import { useSummary } from '../../hooks/useShare'
import type { PeriodReport } from '../../types/share'
import Section from '../common/Section'
import SummaryText from './SummaryText'

/** 전문가가 빨리 읽을 요약. 공유 링크에도 나오므로 소유자만 만들고 지운다. */
export default function PeriodSummary({ report, owner }: { report: PeriodReport; owner: boolean }) {
  const { write, remove } = useSummary(report.reportId)
  const error = write.error ?? remove.error
  if (!report.summary && !(owner && report.summaryAvailable)) return null
  return (
    <Section title="전문가용 요약">
      {report.summary ? (
        <SummaryText text={report.summary} />
      ) : (
        <p className="text-sm text-muted">수의사나 훈련사가 빨리 읽도록 AI가 이 기간의 변화를 몇 문장으로 정리해요. 분석한 숫자만 보내고 이름은 보내지 않아요.</p>
      )}
      {owner && (
        <>
          {report.summary && <p className="text-sm text-muted">공유 링크를 연 사람에게도 보여요. 보내기 전에 읽어 보세요.</p>}
          {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
          {report.summary ? (
            <button type="button" disabled={remove.isPending} onClick={() => { write.reset(); remove.mutate() }} className="btn-small self-start">{remove.isPending ? '지우는 중…' : '요약 지우기'}</button>
          ) : (
            <button type="button" disabled={write.isPending} onClick={() => { remove.reset(); write.mutate() }} className="btn-small self-start">{write.isPending ? '정리하는 중…' : '요약 만들기'}</button>
          )}
        </>
      )}
    </Section>
  )
}
