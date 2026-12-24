import Icon from '../common/Icon'

/** 아이의 평소를 아직 모르는 첫 세 번의 기록에 붙이는 안내. habit은 평소를 알기 전에 점수를 내지 않는 고양이의 기록 */
export default function LearningNotice({ habit = false }: { habit?: boolean }) {
  return (
    <section role="note" className="flex items-start gap-3 rounded-[1.75rem] bg-mild p-5 text-mild-ink">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/70"><Icon name="trend" className="size-5" /></span>
      <div className="space-y-1">
        <h2 className="font-display text-lg">{habit ? '아직 평소 모습을 알아가는 중이에요' : '학습 중이라 잠정 결과예요'}</h2>
        <p className="text-sm">
          {habit
            ? '길이가 비슷한 외출 기록이 3회 쌓이면 그다음 기록부터 이 아이의 평소와 비교해 점수를 알려 드려요.'
            : '점수가 있는 외출 기록이 3회 쌓일 때까지는 이 아이의 평소를 몰라서 일반 기준값과 비교해요. 네 번째 기록부터 이 아이의 평소와 비교해 드려요.'}
        </p>
      </div>
    </section>
  )
}
