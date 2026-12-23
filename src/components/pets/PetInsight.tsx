import { usePetInsights } from '../../hooks/usePets'
import { insightRows } from '../../utils/pet'
import Icon from '../common/Icon'

/** 최근 외출에서 본 모습 몇 줄. 기록이 없으면 없다고 적는다. */
export default function PetInsight({ petId }: { petId: number }) {
  const { data } = usePetInsights()
  const insight = data?.find((i) => i.petId === petId)
  if (!insight) return null
  if (!insight.sessions) return <p className="text-sm text-muted">외출 기록이 생기면 혼자 있을 때 모습을 여기에 적어 드려요.</p>
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-muted">혼자 있을 때 · 최근 {insight.sessions}번</p>
      <ul className="space-y-1.5 text-sm">
        {insightRows(insight).map((row) => (
          <li key={row.icon} className="flex items-center gap-2"><Icon name={row.icon} className="size-4.5 text-grape" />{row.text}</li>
        ))}
      </ul>
    </div>
  )
}
