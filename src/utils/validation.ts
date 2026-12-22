/** 백엔드 규칙과 같다: 8자 이상, 대·소문자·숫자·특수문자 각 1개 이상 */
export const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const PASSWORD_HINT = '8자 이상, 영문 대·소문자, 숫자, 특수문자를 각각 1개 이상 포함해 주세요'
