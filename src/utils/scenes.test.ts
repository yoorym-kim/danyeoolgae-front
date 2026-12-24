import { expect, test } from 'vitest'
import type { ReportClip } from '../types/share'
import type { EvidenceMoment, EvidenceReason } from '../types/report'
import { mainClips, mainMoments, sceneKind } from './scenes'

const moment = (startSec: number, ...reasons: EvidenceReason[]): EvidenceMoment => ({ reasons, startSec, endSec: startSec + 60, zone: null, snapshotUrl: null })
const clip = (day: string, anxietyIndex: number) => ({ sessionId: anxietyIndex, scene: { startedAt: `2026-12-${day}T10:00:00`, anxietyIndex } }) as ReportClip

test('리포트에는 중요한 장면 세 개만 시간 순서로 나온다', () => {
  const all = [moment(0, 'ACTIVE'), moment(100, 'DOOR'), moment(200, 'ONSET', 'PACING'), moment(300, 'ABNORMAL'), moment(400, 'CALM')]
  expect(mainMoments(all).map((m) => m.startSec)).toEqual([200, 300, 400])
  expect(mainMoments(all.slice(0, 2)).map((m) => m.startSec)).toEqual([0, 100])
})

test('기간 리포트에는 불안지수가 높은 외출 세 개만 날짜 순서로 나온다', () => {
  expect(mainClips([clip('01', 60), clip('02', 10), clip('03', 50), clip('04', 70)]).map((c) => c.sessionId)).toEqual([60, 50, 70])
})

test('숨는 곳에 머문 장면은 기다림이라고 쓰지 않는다', () => {
  expect(sceneKind({ kind: 'WAIT', zone: '숨는 곳' })).toBe('숨어 있음')
  expect(sceneKind({ kind: 'WAIT', zone: '현관' })).toBe('서서 기다림')
  expect(sceneKind({ kind: 'ABNORMAL', zone: null })).toBe('평소와 다른 행동')
})
