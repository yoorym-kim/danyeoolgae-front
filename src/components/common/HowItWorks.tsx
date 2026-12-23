import Icon, { type IconName } from './Icon'

const STEPS: { icon: IconName; label: string }[] = [
  { icon: 'camera', label: '외출 영상을 올리면' },
  { icon: 'pet', label: 'AI가 행동을 살피고' },
  { icon: 'trend', label: '불안지수로 알려 줘요' },
]

/** 어떤 서비스인지 세 칸으로 보여 준다. */
export default function HowItWorks() {
  return (
    <ol className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-5">
      {STEPS.map(({ icon, label }) => (
        <li key={icon} className="flex flex-col items-center gap-2.5">
          <span className="pixel-box flex size-12 items-center justify-center text-grape lg:size-14"><Icon name={icon} className="size-6 lg:size-7.5" /></span>
          <span className="text-balance text-sm font-semibold lg:text-base">{label}</span>
        </li>
      ))}
    </ol>
  )
}
