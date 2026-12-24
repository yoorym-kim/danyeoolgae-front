import { expect, test } from 'vitest'
import { timelineTotals, unseenPlaces } from './timeline'

test('상태마다 시간을 더하고 없는 상태는 뺀다', () => {
  expect(timelineTotals([
    { kind: 'PACING', startSec: 0, endSec: 30 },
    { kind: 'REST', startSec: 30, endSec: 90 },
    { kind: 'PACING', startSec: 100, endSec: 110 },
  ])).toEqual([{ kind: 'PACING', seconds: 40 }, { kind: 'REST', seconds: 60 }])
})

test('안 보인 시간을 마지막으로 보인 곳마다 더한다', () => {
  expect(unseenPlaces([
    { startSec: 0, endSec: 20, lastZone: null },
    { startSec: 30, endSec: 60, lastZone: '현관' },
    { startSec: 80, endSec: 95, lastZone: '현관' },
  ])).toEqual([{ zone: '현관', seconds: 45 }, { zone: null, seconds: 20 }])
})
