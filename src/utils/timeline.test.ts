import { expect, test } from 'vitest'
import { timelineTotals } from './timeline'

test('상태마다 시간을 더하고 없는 상태는 뺀다', () => {
  expect(timelineTotals([
    { kind: 'PACING', startSec: 0, endSec: 30 },
    { kind: 'REST', startSec: 30, endSec: 90 },
    { kind: 'PACING', startSec: 100, endSec: 110 },
  ])).toEqual([{ kind: 'PACING', seconds: 40 }, { kind: 'REST', seconds: 60 }])
})
