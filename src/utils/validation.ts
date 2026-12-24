/** 백엔드 규칙과 같다: 8자 이상, 대·소문자·숫자·특수문자 각 1개 이상 */
export const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const emailError = (email: string) => (EMAIL_PATTERN.test(email) ? '' : '잘못된 이메일 형식입니다')

export const PASSWORD_HINT = '8자 이상, 영문 대·소문자, 숫자, 특수문자를 각각 1개 이상 포함해 주세요'

/** 새 비밀번호와 확인 칸. 가입과 비밀번호 변경이 함께 쓴다. */
export const passwordErrors = ({ password, confirm }: { password: string; confirm: string }) => ({
  password: PASSWORD_PATTERN.test(password) ? '' : PASSWORD_HINT,
  confirm: confirm && confirm === password ? '' : confirm ? '비밀번호가 서로 달라요' : '비밀번호를 한 번 더 입력해 주세요',
})

/** 남은 시간(ms) → "9:05" */
export const countdown = (ms: number) => {
  const sec = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`
}

/** 앞뒤 공백은 저장할 때 지운다. */
export const nicknameError = (value: string) => {
  const { length } = value.trim()
  return length >= 2 && length <= 12 ? '' : '닉네임은 2~12자로 입력해 주세요'
}
