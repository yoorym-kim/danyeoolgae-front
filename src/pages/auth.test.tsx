// @vitest-environment jsdom
import { screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { answer, open, refuse, sent, setupApp, title } from '../test/app'

setupApp()

test('M002 로그인하지 않으면 로그인 화면을 보여 준다', async () => {
  answer({ 'POST /auth/refresh': refuse(401, 'UNAUTHORIZED', '다시 로그인해 주세요') })
  open('/sessions', { guest: true })
  expect(await title('혼자 있는 시간을 살펴볼게요')).toBeTruthy()
})

test('M002 이메일과 비밀번호를 쓰지 않으면 보내지 않고 이유를 알려 준다', async () => {
  const user = open('/login', { guest: true })
  await user.click(await screen.findByRole('button', { name: '로그인' }))
  expect(screen.getByText('비밀번호를 입력해 주세요')).toBeTruthy()
  expect(sent).toEqual([])
})

test('M002 비밀번호가 틀리면 서버의 안내를 보여 주고 입력을 지우지 않는다', async () => {
  answer({ 'POST /auth/login': refuse(401, 'LOGIN_FAILED', '이메일이나 비밀번호가 맞지 않습니다') })
  const user = open('/login', { guest: true })
  await user.type(await screen.findByLabelText(/이메일/), 'demo@example.com')
  await user.type(screen.getByLabelText('비밀번호'), 'wrong-pass1')
  await user.click(screen.getByRole('button', { name: '로그인' }))
  expect((await screen.findByRole('alert')).textContent).toContain('맞지 않습니다')
  expect(screen.getByLabelText<HTMLInputElement>(/이메일/).value).toBe('demo@example.com')
})

test('M002 로그인하면 홈으로 간다', async () => {
  answer({ 'POST /auth/login': { accessToken: 'a', refreshToken: 'r', expiresIn: 900 } })
  const user = open('/login', { guest: true })
  await user.type(await screen.findByLabelText(/이메일/), 'demo@example.com')
  await user.type(screen.getByLabelText('비밀번호'), 'Demo1234!')
  await user.click(screen.getByRole('button', { name: '로그인' }))
  expect(await title('안녕하세요, 시연용님')).toBeTruthy()
  expect(window.location.pathname).toBe('/')
})

test('M001 약관에 동의하지 않으면 가입 요청을 보내지 않는다', async () => {
  const user = open('/signup', { guest: true })
  await user.type(await screen.findByLabelText(/이메일/), 'new@example.com')
  await user.type(screen.getByLabelText('비밀번호'), 'Demo1234!')
  await user.type(screen.getByLabelText(/비밀번호 확인/), 'Demo1234!')
  await user.click(screen.getByRole('button', { name: '가입하기' }))
  expect(screen.getByText('이용약관에 동의해야 가입할 수 있어요')).toBeTruthy()
  expect(sent).toEqual([])
  await user.click(screen.getByRole('checkbox'))
  await user.click(screen.getByRole('button', { name: '가입하기' }))
  expect(sent[0]).toEqual({ call: 'POST /auth/signup', body: { email: 'new@example.com', password: 'Demo1234!', termsAgreed: true } })
})

test('M001 처음 가입한 사람은 반려동물을 먼저 소개한다', async () => {
  answer({ 'GET /users/me': { email: 'new@example.com', nickname: '새사람', onboarded: false }, 'GET /pets': [] })
  open('/')
  expect(await title('반려동물을 소개해 주세요')).toBeTruthy()
})
