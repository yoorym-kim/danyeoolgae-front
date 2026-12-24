export interface ServerEvent {
  name: string
  data: string
}

/** 조각나 도착하는 텍스트에서 끝난 이벤트만 꺼낸다. ':'로 시작하는 줄은 연결 확인용이라 버린다. */
export function sseParser() {
  let rest = ''
  return (chunk: string): ServerEvent[] => {
    const blocks = (rest + chunk).split('\n\n')
    rest = blocks.pop()!
    return blocks.flatMap((block) => {
      const field = (name: string) =>
        block
          .split('\n')
          .filter((line) => line.startsWith(`${name}:`))
          .map((line) => line.slice(name.length + 1).replace(/^ /, ''))
          .join('\n')
      const data = field('data')
      return data ? [{ name: field('event') || 'message', data }] : []
    })
  }
}
