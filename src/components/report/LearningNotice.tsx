import Icon from '../common/Icon'

/** 아이의 평소를 아직 모르는 첫 세 번의 기록에 붙이는 안내 */
export default function LearningNotice() {
  return (
    <section role="note" className="flex items-start gap-3 rounded-[1.75rem] bg-mild p-5 text-mild-ink">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/70"><Icon name="trend" className="size-5" /></span>
      <div className="space-y-1">
        <h2 className="font-display text-lg">학습 중이라 잠정 결과예요</h2>
        <p className="text-sm">점수가 있는 외출 기록이 3회 쌓일 때까지는 이 아이의 평소를 몰라서 일반 기준값과 비교해요. 네 번째 기록부터 이 아이의 평소와 비교해 드려요.</p>
      </div>
    </section>
  )
}
