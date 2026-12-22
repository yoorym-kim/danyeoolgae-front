import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../constants'
import { useUploadStore } from '../stores/uploadStore'
import { uploadInProgress } from '../utils/layout'
import { useLogout } from './useAuth'

export function useConfirmedLogout() {
  const navigate = useNavigate()
  const { mutate } = useLogout()
  return () => {
    // 로그아웃하면 전송이 멈추고 이어올리기 기록도 지워진다.
    if (uploadInProgress(useUploadStore.getState().phase) && !window.confirm('올리는 중인 영상이 있어요. 로그아웃하면 업로드가 멈추고 이어 올릴 수 없어요. 로그아웃할까요?')) return
    mutate(undefined, { onSettled: () => navigate(ROUTES.login, { replace: true }) })
  }
}
