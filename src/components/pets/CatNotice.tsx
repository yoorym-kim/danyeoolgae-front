/** 실제 고양이 외출로 확인하기 전까지 고양이를 다루는 자리에 붙이는 안내(백엔드 docs/cat-signals.md) */
export default function CatNotice() {
  return (
    <p role="note" className="rounded-2xl bg-mild p-4 text-sm text-mild-ink">
      <b>고양이 분석은 시험 기능이에요.</b> 멀리 있거나 가려진 고양이는 놓칠 수 있고, 화면에 보인 시간이 짧으면 점수가 나오지 않아요. 이탈 알림과 쉬운 설명, AI 대화는 아직 강아지 기록에서만 쓸 수 있어요.
    </p>
  )
}
