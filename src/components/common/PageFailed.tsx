/** 화면 파일을 받지 못했을 때. 앱 전체가 비지 않게 이 자리만 바꿔 보여 준다. */
export default function PageFailed() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-6 text-center">
      <p role="alert">화면을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.</p>
      <p className="text-sm text-muted">영상을 올리는 중이면 다 올린 뒤에 눌러 주세요.</p>
      <button type="button" onClick={() => window.location.reload()} className="btn w-full">다시 불러오기</button>
    </main>
  )
}
