/** 백엔드 공통 응답 형식: {"code","message","data"} */
export interface ApiResponse<T> {
  code: string
  message: string
  data: T
}
