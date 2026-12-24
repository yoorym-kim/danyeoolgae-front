import logo from '../../assets/logo.webp'
import wordmark from '../../assets/wordmark.webp'

/** 로고. 첫 화면에는 캐릭터가 있는 큰 로고를, 메뉴처럼 좁은 곳에는 `small`로 글자만 쓴다. 크기는 className으로 정한다. */
export default function Logo({ small = false, className }: { small?: boolean; className: string }) {
  return small
    ? <img src={wordmark} width={400} height={120} alt="다녀올개!" className={`w-auto ${className}`} />
    : <img src={logo} width={840} height={594} alt="다녀올개!" className={`h-auto ${className}`} />
}
