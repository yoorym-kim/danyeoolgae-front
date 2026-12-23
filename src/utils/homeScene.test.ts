import { expect, test } from 'vitest'
import { sceneAt, START_AFTER_BYE, STILL_FRAME } from './homeScene'

test('주인이 인사하고 나가면 문이 닫히고 둘이 배웅한다', () => {
  expect(sceneAt(1)).toMatchObject({ doorOpen: true, owner: { x: 14 }, says: { dog: false, cat: false } })
  expect(sceneAt(5)).toMatchObject({ doorOpen: false, owner: null, says: { dog: true, cat: true } })
})

test('배웅은 처음 한 번뿐이고 그 뒤로는 놀다 쉬기를 되풀이한다', () => {
  for (let t = START_AFTER_BYE; t < 80; t += 0.5) {
    const s = sceneAt(t)
    expect([s.doorOpen, s.owner, s.says.dog, s.says.cat]).toEqual([false, null, false, false])
  }
  expect(sceneAt(START_AFTER_BYE + 1).dog.pose).toBe('run')
  expect(sceneAt(START_AFTER_BYE + 10)).toMatchObject({ dog: { pose: 'nap' }, cat: { pose: 'nap' } })
  expect(sceneAt(STILL_FRAME)).toMatchObject({ dog: { pose: 'sit' }, says: { dog: false, cat: false } })
})
