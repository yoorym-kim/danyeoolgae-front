import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../constants'
import { useLogout } from '../../hooks/useAuth'
import { useUploadStore } from '../../stores/uploadStore'
import { canLeave, uploadInProgress } from '../../utils/layout'
import Icon from '../common/Icon'
import Modal from '../common/Modal'

/** 로그아웃 단추와 한 번 더 묻는 창 */
export default function LogoutButton({ className }: { className: string }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const { mutate, isPending } = useLogout()
  const uploading = useUploadStore((s) => uploadInProgress(s.phase))
  return (
    <>
      <button type="button" onClick={() => canLeave() && setOpen(true)} className={className}>
        <Icon name="logout" />로그아웃
      </button>
      {open && (
        <Modal title="로그아웃할까요?" onClose={() => !isPending && setOpen(false)}>
          {/* 로그아웃하면 전송이 멈추고 이어올리기 기록도 지워진다. */}
          <p className="text-sm">{uploading ? '올리는 중인 영상이 있어요. 로그아웃하면 업로드가 멈추고 이어 올릴 수 없어요.' : '다시 보려면 로그인해야 해요.'}</p>
          <div className="flex gap-4">
            <button type="button" onClick={() => setOpen(false)} disabled={isPending} className="btn-line flex-1">취소</button>
            <button type="button" onClick={() => mutate(undefined, { onSettled: () => navigate(ROUTES.login, { replace: true }) })} disabled={isPending} className="btn flex-1">
              {isPending ? '로그아웃 중…' : '로그아웃'}
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
