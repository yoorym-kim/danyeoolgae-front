import { describe, expect, it } from 'vitest'
import { sseParser } from './sse'

describe('sseParser', () => {
  it('나뉘어 온 이벤트를 이어 붙이고 확인 신호는 버린다', () => {
    const parse = sseParser()
    expect(parse(':connected\n\nevent:session.sta')).toEqual([])
    expect(parse('tus\ndata:{"sessionId":1}\n')).toEqual([])
    expect(parse('\n:ping\n\nevent: alert.created\ndata: {}\n\n')).toEqual([
      { name: 'session.status', data: '{"sessionId":1}' },
      { name: 'alert.created', data: '{}' },
    ])
  })
})
