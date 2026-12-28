// @vitest-environment jsdom
import { screen, waitFor } from '@testing-library/react'
import { expect, test } from 'vitest'
import { answer, open, refuse, sent, setupApp, title } from '../test/app'

setupApp()

test('R008 홈은 반려동물마다 최근 등급을 보여 주고 메뉴에서 지금 위치를 알린다', async () => {
  open('/')
  await title('안녕하세요, 시연용님')
  expect((await screen.findAllByText('보리')).length).toBeGreaterThan(0)
  expect((await screen.findAllByText(/평균 10분 뒤 안정돼요/)).length).toBeGreaterThan(0)
  expect(screen.getAllByRole('link', { name: '홈' })[0].getAttribute('aria-current')).toBeTruthy()
})

test('C001 메뉴로 다른 화면에 갈 수 있다', async () => {
  const user = open('/')
  await title('안녕하세요, 시연용님')
  await user.click(screen.getAllByRole('link', { name: '추세' })[0])
  expect(await title('추세')).toBeTruthy()
  expect(await screen.findByText('평균 불안지수')).toBeTruthy()
})

test('C001 없는 주소는 안내하고 홈으로 돌아갈 수 있다', async () => {
  open('/nope')
  expect(await title('페이지를 찾을 수 없어요')).toBeTruthy()
  expect(screen.getByRole('link', { name: '홈으로' })).toBeTruthy()
})

test('Z002 구역을 고치기 전에는 저장할 수 없고, 고친 구역만 저장한다', async () => {
  const user = open('/zones')
  await title('카메라/구역 관리')
  const save = await screen.findByRole<HTMLButtonElement>('button', { name: '저장하기' })
  expect(save.disabled).toBe(true)
  await user.click(screen.getByRole('button', { name: '러그 수정' }))
  const name = screen.getByLabelText('구역 이름')
  await user.clear(name)
  await user.type(name, '방석')
  expect(save.disabled).toBe(true) // 고치는 중에는 저장하지 않는다
  await user.click(screen.getByRole('button', { name: '수정 완료' }))
  await user.click(save)
  await waitFor(() => expect(sent.at(-1)?.call).toBe('PUT /scenes/1/zones'))
  expect((sent.at(-1)!.body as { zones: { name: string }[] }).zones.map((z) => z.name)).toEqual(['현관', '방석'])
  expect(await screen.findByText('카메라 장면 / 구역을 저장했어요!')).toBeTruthy()
})

test('S002 영상을 고르기 전에는 올릴 수 없다', async () => {
  open('/upload')
  await title('영상 올리기')
  expect((await screen.findByRole<HTMLButtonElement>('button', { name: '올리기' })).disabled).toBe(true)
  expect(screen.getByText('영상에 나오는 아이를 골라 주세요.')).toBeTruthy()
})

test('S002 5GB가 넘는 영상은 이유를 알려 준다', async () => {
  const user = open('/upload')
  const input = await screen.findByLabelText<HTMLInputElement>(/파일 선택/)
  await user.upload(input, Object.defineProperty(new File(['x'], 'big.mp4', { type: 'video/mp4' }), 'size', { value: 6 * 1024 ** 3 }))
  expect(await screen.findByText('최대 5GB까지 올릴 수 있어요')).toBeTruthy()
  expect(screen.getByRole<HTMLButtonElement>('button', { name: '올리기' }).disabled).toBe(true)
})

test('E001 기간을 12주보다 길게 고르면 리포트를 만들 수 없다', async () => {
  const user = open('/reports')
  const from = await screen.findByLabelText('시작일')
  await user.clear(from)
  await user.type(from, '2026-01-01')
  expect(screen.getByRole('alert')).toBeTruthy()
  expect(screen.getByRole<HTMLButtonElement>('button', { name: '리포트 만들기' }).disabled).toBe(true)
})

test('E001 기간 리포트를 만들지 못하면 서버의 안내를 보여 준다', async () => {
  answer({ 'POST /pets/1/reports': refuse(409, 'NO_RECORD', '이 기간에 분석한 기록이 없습니다') })
  const user = open('/reports')
  await user.click(await screen.findByRole('button', { name: '리포트 만들기' }))
  expect(await screen.findByText('이 기간에 분석한 기록이 없습니다')).toBeTruthy()
  expect(sent.at(-1)?.body).toEqual({ fromDate: '2026-11-30', toDate: '2026-12-28' })
})

test('M003 닉네임을 바꾸면 저장하고 창을 닫는다', async () => {
  answer({ 'PATCH /users/me': { email: 'demo@example.com', nickname: '보리집', onboarded: true } })
  const user = open('/account')
  await user.click(await screen.findByRole('button', { name: '닉네임 수정' }))
  const input = screen.getByRole('textbox')
  await user.clear(input)
  await user.type(input, '보리집')
  await user.click(screen.getByRole('button', { name: '저장하기' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(sent.at(-1)).toMatchObject({ call: 'PATCH /users/me', body: { nickname: '보리집' } })
})

test('P001 P003 등록한 반려동물의 정보를 보여 준다', async () => {
  open('/pets/1')
  expect(await screen.findByText('9.2kg')).toBeTruthy()
  expect(screen.getByText('2021-04-12')).toBeTruthy()
})

test('F002 소유자는 초대 링크를 만들 수 있다', async () => {
  answer({ 'POST /households/1/invites': { inviteUrl: 'https://example.com/invite/t', expiresAt: '2026-12-31T03:00:00' } })
  const user = open('/family')
  await user.click(await screen.findByRole('button', { name: '초대 링크 만들기' }))
  expect(await screen.findByDisplayValue('https://example.com/invite/t')).toBeTruthy()
})

test('P001 고양이를 고르면 시험 기능이라고 알리고 고양이로 등록한다', async () => {
  const user = open('/pets')
  await title('반려동물 프로필')
  await user.click(await screen.findByRole('button', { name: /등록/ }))
  expect(screen.queryByText('고양이 분석은 시험 기능이에요.')).toBeNull()
  await user.click(screen.getByRole('radio', { name: '고양이' }))
  expect(screen.getByText('고양이 분석은 시험 기능이에요.')).toBeTruthy()
  await user.type(screen.getByLabelText(/^이름/), '나비')
  await user.click(screen.getByRole('radio', { name: '여자아이' }))
  await user.selectOptions(screen.getByLabelText('품종'), '코리안 숏헤어')
  await user.click(screen.getByRole('button', { name: '등록하기' }))
  await waitFor(() => expect(sent.find((s) => s.call === 'POST /pets')?.body).toMatchObject({ name: '나비', species: 'CAT', breed: '코리안 숏헤어' }))
})
