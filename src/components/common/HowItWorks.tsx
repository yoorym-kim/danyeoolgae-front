import Icon, { type IconName } from './Icon'

const STEPS: { icon: IconName; label: string }[] = [
  { icon: 'camera', label: '외출 영상을 올리면' },
  { icon: 'pet', label: 'AI가 행동을 살피고' },
  { icon: 'trend', label: '불안지수로 알려 줘요' },
]

/** 어떤 서비스인지 세 칸으로 보여 준다. */
export default function HowItWorks() {
  return (
    <ol className="mx-auto grid max-w-md grid-cols-3 gap-5">
      {STEPS.map(({ icon, label }) => (
        <li key={icon} className="flex flex-col items-center gap-2.5">
          <span className="card flex size-14 items-center justify-center rounded-2xl text-violet-deep"><Icon name={icon} className="size-6" /></span>
          <span className="text-center text-sm font-semibold text-balance">{label}</span>
        </li>
      ))}
    </ol>
  )
}
