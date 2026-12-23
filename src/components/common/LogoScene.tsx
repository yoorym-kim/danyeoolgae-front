import HomeScene from './HomeScene'
import Logo from './Logo'

/** 로고를 집 안 장면의 말풍선으로 쓴다. 꼬리가 문 앞의 주인을 향한다. */
export default function LogoScene({ className, logoClassName, sceneClassName = '' }: { className: string; logoClassName: string; sceneClassName?: string }) {
  return (
    <div className={`mx-auto text-left ${className}`}>
      <Logo className={`ml-[6%] ${logoClassName}`} />
      <HomeScene bye className={`mt-1 w-full ${sceneClassName}`} />
    </div>
  )
}
