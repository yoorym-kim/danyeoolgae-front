/** AI가 쓴 요약. 보호자와 링크로 연 사람이 같은 안내와 함께 읽는다. */
export default function SummaryText({ text }: { text: string }) {
  return (
    <>
      <p className="leading-relaxed break-words">{text}</p>
      <p className="text-xs text-muted">AI가 이 리포트의 숫자를 문장으로 옮긴 요약이에요. 숫자가 다르게 읽히면 아래 그래프와 표를 봐 주세요.</p>
    </>
  )
}
