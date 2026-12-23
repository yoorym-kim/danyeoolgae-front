import { expect, test } from 'vitest'
import { ICONS } from '../components/common/iconPixels'
import { CAT_PAW, DOG_PAW, FACES } from '../components/common/petPixels'
import { CAT, DOG, OWNER } from '../components/common/scenePixels'
import { mirror, pixelChars, pixelPath } from './pixel'

test('가로로 이어진 점은 한 조각으로 합친다', () => {
  expect(pixelPath(['.##.', '#..#'], '#')).toBe('M1 0h2v1h-2zM0 1h1v1h-1zM3 1h1v1h-1z')
})

test('절반 그림을 좌우 대칭으로 펼친다', () => {
  expect(mirror(['ab.'])).toEqual(['ab..ba'])
  expect(pixelChars(['a.b', 'b..'])).toEqual(['a', 'b'])
})

test('아이콘은 모두 12×12, 얼굴은 35×35이다', () => {
  for (const [name, rows] of Object.entries(ICONS)) {
    expect(rows.length, name).toBe(12)
    expect(rows.every((r) => r.length === 12), name).toBe(true)
  }
  for (const [name, rows] of Object.entries(FACES)) {
    expect(rows.length, name).toBe(35)
    expect(rows.every((r) => r.length === 35), name).toBe(true)
  }
  const sprites = [...Object.values(DOG), ...Object.values(CAT), OWNER].flat().map((s) => s.rows)
  for (const rows of [CAT_PAW, DOG_PAW, ...sprites]) expect(new Set(rows.map((r) => r.length)).size).toBe(1)
})
