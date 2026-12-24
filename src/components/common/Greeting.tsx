import { useMe } from '../../hooks/useMe'

/** 홈의 인사말. 이름은 내 계정에서 바꾼다. */
export default function Greeting() {
  const { data } = useMe()
  return <h1 className="title">{data?.nickname ? `안녕하세요, ${data.nickname}님` : '안녕하세요!'}</h1>
}
