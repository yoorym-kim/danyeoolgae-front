import { ACCOUNT_DAYS, VIDEO_DAYS } from '../../constants'

/** 영상과 개인정보를 어떻게 보관하고 지우는지. 가입 화면과 내 계정이 함께 쓴다. */
export default function DataPolicy() {
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm">
      <li>이메일, 닉네임, 아이 정보와 올린 영상을 불안지수 리포트를 만드는 데 써요.</li>
      <li>영상과 캡처 화면은 올린 지 {VIDEO_DAYS}일이 지나면 지워요. 분석 결과와 리포트는 남아요.</li>
      <li>구역을 그린 화면 한 장은 다음에 겹쳐 보여 드리려고 카메라 장면과 함께 보관해요. 배경을 새로 저장하면 이전 화면은 지워요.</li>
      <li>탈퇴하면 영상과 사진은 바로, 계정과 기록은 {ACCOUNT_DAYS}일 뒤에 지워요. 함께하는 가족이 있으면 아이의 기록은 가족에게 남아요.</li>
      <li>쉬운 설명을 누르면 분석한 숫자만 외부 AI(Claude)로 보내요. 영상, 이름, 이메일은 보내지 않아요.</li>
      <li>영상에 사람이 나오면 그대로 저장돼요. 함께 사는 사람에게 미리 알려 주세요.</li>
    </ul>
  )
}
