// @vitest-environment jsdom
import { screen, waitFor, within } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { answer, open, refuse, sent, setupApp, title } from '../test/app'

setupApp()
const chat = { 'GET /sessions/8/corrections': { items: [], durationSec: 1800, chatAvailable: true } }

test('S006 외출 기록에서 끝나지 않은 분석과 등급을 함께 보여 준다', async () => {
  open('/sessions')
  await title('외출 기록')
  expect(await screen.findByText('분석 중')).toBeTruthy()
  expect(screen.getByText('분석 실패')).toBeTruthy()
  expect(screen.getAllByText('불안').length).toBeGreaterThan(0)
})

test('R005 R009 리포트는 불안지수와 등급, 이전 외출과의 차이를 말한다', async () => {
  open('/sessions/8')
  await title('세션 리포트')
  expect((await screen.findAllByText('71')).length).toBeGreaterThan(0)
  expect((await screen.findAllByText(/이전보다/)).length).toBeGreaterThan(0)
  // 열람 기록은 영상을 재생할 때만 남긴다
  expect(sent).toEqual([])
})

test('A004 분석 중인 기록은 리포트 대신 진행률을 보여 준다', async () => {
  open('/sessions/12')
  expect(await screen.findByText(/40%/)).toBeTruthy()
  expect(screen.queryByText('불안지수')).toBeNull()
})

test('A006 분석에 실패하면 이유를 알리고 다시 분석할 수 있다', async () => {
  const user = open('/sessions/11')
  expect(await screen.findByText(/영상 분석을 마치지 못했어요/)).toBeTruthy()
  await user.click(screen.getByRole('button', { name: /다시 분석/ }))
  await waitFor(() => expect(sent.map((s) => s.call)).toContain('POST /sessions/11/reanalyze'))
})

test('P004 두 마리 영상은 아이를 고르고 사진을 눌러 지정한다', async () => {
  const user = open('/sessions/10')
  await title('어느 아이인지 알려 주세요')
  const save = screen.getByRole<HTMLButtonElement>('button', { name: '저장하기' })
  expect(save.disabled).toBe(true)
  const who = within(screen.getByRole('group', { name: '지정할 아이' }))
  const [first, second] = screen.getAllByRole('button', { name: /^개체 / })
  await user.click(who.getByRole('button', { name: '초코' }))
  await user.click(first)
  await user.click(who.getByRole('button', { name: '보리' }))
  await user.click(second)
  await user.click(save)
  await waitFor(() => expect(sent.filter((s) => s.call === 'PUT /sessions/10/tracks/pets')).toHaveLength(1))
  const { assignments } = sent.find((s) => s.call === 'PUT /sessions/10/tracks/pets')!.body as { assignments: { petId: number }[] }
  expect(assignments.map((a) => a.petId).sort()).toEqual([1, 2])
})

test('P004 같은 사진을 다시 누르면 취소되고, 고르지 않은 개체는 빼고 저장한다', async () => {
  const user = open('/sessions/10')
  await title('어느 아이인지 알려 주세요')
  const [first, second] = screen.getAllByRole('button', { name: /^개체 / })
  await user.click(first)
  await user.click(first)
  expect(screen.getByRole<HTMLButtonElement>('button', { name: '저장하기' }).disabled).toBe(true)
  await user.click(second)
  expect(screen.getByText(/고르지 않은 1장은 빼고 계산해요/)).toBeTruthy()
  await user.click(screen.getByRole('button', { name: '저장하기' }))
  await waitFor(() => expect(sent.some((s) => s.call === 'PUT /sessions/10/tracks/pets')).toBe(true))
})

test('R009 AI가 제안한 구간은 보호자가 누르기 전에는 저장하지 않는다', async () => {
  answer({
    ...chat,
    'POST /sessions/8/chat': { reply: '2분부터 20분까지를 움직임으로 고칠까요?', corrections: [{ startSec: 120, endSec: 1200, actual: 'MOVE' }] },
    'PUT /sessions/8/corrections': { items: [{ startSec: 120, endSec: 1200, actual: 'MOVE' }], before: { anxietyIndex: 71, grade: 'ANXIOUS' }, after: { anxietyIndex: 40, grade: 'MILD' } },
  })
  const user = open('/sessions/8')
  await user.click(await screen.findByRole('button', { name: 'AI에게 묻기' }))
  const box = within(screen.getByRole('dialog', { name: 'AI 도우미' }))
  await user.type(box.getByLabelText('AI에게 할 말'), '처음에 서성인 건 저랑 논 거예요')
  await user.click(box.getByRole('button', { name: '보내기' }))
  expect(await box.findByText('이렇게 고칠까요?')).toBeTruthy()
  expect(sent.map((s) => s.call)).not.toContain('PUT /sessions/8/corrections')
  await user.click(box.getByRole('button', { name: '이대로 고치기' }))
  await waitFor(() => expect(sent).toContainEqual({ call: 'PUT /sessions/8/corrections', body: { items: [{ startSec: 120, endSec: 1200, actual: 'MOVE' }] } }))
  expect(await box.findByText('불안지수가 71점에서 40점으로 바뀌었어요. 등급은 불안에서 경미로 바뀌었어요.')).toBeTruthy()
})

test('R009 AI의 제안을 거절하면 고치지 않는다', async () => {
  answer({ ...chat, 'POST /sessions/8/chat': { reply: '고칠까요?', corrections: [{ startSec: 0, endSec: 60, actual: 'REST' }] } })
  const user = open('/sessions/8')
  await user.click(await screen.findByRole('button', { name: 'AI에게 묻기' }))
  await user.click(screen.getByRole('button', { name: '왜 이런 점수가 나왔어요?' }))
  await user.click(await screen.findByRole('button', { name: '아니에요' }))
  expect(screen.getByText('고치지 않았어요.')).toBeTruthy()
  expect(sent.map((s) => s.call)).not.toContain('PUT /sessions/8/corrections')
})

test('R009 AI에게 보내지 못한 말은 입력칸에 남는다', async () => {
  answer({ ...chat, 'POST /sessions/8/chat': refuse(502, 'CHAT_FAILED', '답을 만들지 못했습니다') })
  const user = open('/sessions/8')
  await user.click(await screen.findByRole('button', { name: 'AI에게 묻기' }))
  const input = screen.getByLabelText<HTMLTextAreaElement>('AI에게 할 말')
  await user.type(input, '물 마신 거예요{Enter}')
  expect(await screen.findByText('답을 만들지 못했습니다')).toBeTruthy()
  expect(input.value).toBe('물 마신 거예요')
})

test('R009 AI를 쓸 수 없으면 묻는 단추를 보여 주지 않는다', async () => {
  open('/sessions/8')
  await screen.findAllByText('71')
  expect(screen.queryByRole('button', { name: 'AI에게 묻기' })).toBeNull()
})

test('R009 주요 장면 목록을 시간과 장소로 보여 준다', async () => {
  open('/sessions/9/scenes')
  await title('주요 장면')
  expect(await screen.findByText(/가장 오래 움직인 장면/)).toBeTruthy()
})

test('S006 없는 기록을 열면 서버의 안내를 보여 준다', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  answer({ 'GET /sessions/99': refuse(404, 'SESSION_NOT_FOUND', '기록을 찾을 수 없습니다') })
  open('/sessions/99')
  expect(await screen.findByText('기록을 찾을 수 없습니다', {}, { timeout: 4_000 })).toBeTruthy()
})
