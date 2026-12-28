<p align="center"><img src="docs/logo.webp" alt="다녀올개!" width="420"></p>

# 다녀올개! 프론트엔드

외출 중 집에서 찍은 영상을 올리면 반려동물의 행동을 분석해 외출마다 불안지수 리포트를 보여 주는 웹앱(PWA)입니다. https://danyeoolgae-front.vercel.app 에 배포되어 있습니다. 백엔드와 분석 워커는 [danyeoolgae](https://github.com/yoorym-kim/danyeoolgae)에 있습니다.

### ☘️ Tech Stack
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat&logo=vercel&logoColor=white)

React 19, Vite, TypeScript, React Router, TanStack Query, Zustand, Tailwind CSS, vite-plugin-pwa

![홈 화면](docs/screen-home.webp)

| 휴대폰 홈 | 세션 리포트 | AI 도우미 | 추세 |
|---|---|---|---|
| <img src="docs/screen-mobile.webp" alt="휴대폰 홈 화면" width="230"> | <img src="docs/screen-report.webp" alt="세션 리포트 화면" width="230"> | <img src="docs/screen-chat.webp" alt="AI 도우미 화면" width="230"> | <img src="docs/screen-progress.webp" alt="불안지수 추세 화면" width="230"> |

| 판단한 장면 | 구역 지정 | 알림 | 공유받은 사람이 보는 리포트 |
|---|---|---|---|
| <img src="docs/screen-moments.webp" alt="판단한 장면 화면" width="230"> | <img src="docs/screen-zones.webp" alt="구역을 그리는 화면" width="230"> | <img src="docs/screen-alert.webp" alt="알림 창" width="230"> | <img src="docs/screen-share.webp" alt="공유 리포트 화면" width="230"> |

<sub>화면의 기록은 지어낸 시연 데이터입니다.</sub>

## 화면

| 화면 | 내용 |
|---|---|
| 로그인, 회원가입 | 이메일 인증코드나 카카오로 가입. 반려동물 등록과 닉네임 입력으로 이어짐 |
| 홈 | 반려동물별 최근 등급, 최근 외출의 지표, 다음 외출 제안 메모지, 불안지수 추세 |
| 영상 올리기 | 최대 5GB를 나눠 올리고, 끊기면 이어서 올림. 올릴 영상의 화면에서 구역을 확인하고, 분석 진행률을 표시 |
| 외출 기록 | 기간, 외출 시간대, 반려동물로 고르고 정렬 |
| 세션 리포트 | 불안지수, 시간 흐름, 평소와의 비교, 판단한 장면 재생, 머문 곳, 다음 외출 제안, 여러 마리일 때 아이 지정, 다시 분석, A4 PDF |
| AI 도우미 | 쉬운 설명을 보고, 실제와 다른 부분을 말로 알려 고칠 구간을 제안받음 |
| 추세 | 불안지수, 안정 비율, 불안 시작 시점, 자주 있는 장소의 주·일 단위 그래프 |
| 카메라/구역 관리 | 영상 화면 위에 구역을 그리거나 AI가 찾은 구역을 고름 |
| 반려동물 프로필 | 사진, 정보 등록·수정·삭제. 여러 마리 가능 |
| 전문가 공유 | 기간 리포트, 요약 문장, 고른 장면 사진, 만료되는 링크. 받은 사람은 로그인 없이 열람 |
| 우리집 초대 | 링크로 가족을 초대하고 구성원을 관리 |
| 알림 | 분석 결과, 평소와 다른 기록, 하루 요약. 푸시와 조용한 시간 설정 |
| 내 계정 | 비밀번호 변경, 알림 설정, 건의하기, 회원 탈퇴 |

휴대폰과 넓은 화면을 모두 지원합니다.

## 핵심 기술

| 기술 | 하는 일 |
|---|---|
| S3로 나눠 올리기 | 영상을 조각으로 나눠 브라우저에서 S3로 바로 올립니다. 끊기거나 화면을 끄면 올라간 조각을 확인해 나머지만 올립니다 |
| 실시간 상태(SSE) | 분석 진행률과 새 알림을 서버가 바로 보냅니다. 연결이 끊기면 3~10초마다 직접 확인합니다 |
| PWA와 푸시 | 홈 화면에 앱으로 설치하고, 앱을 닫아도 서비스 워커가 푸시를 받아 보여 줍니다 |
| 로그인 유지 | 액세스 토큰은 메모리에만 두고 만료 30초 전에 새로 받습니다. 여러 탭이 함께 요청하지 않게 순서를 맞춥니다 |
| 카카오 로그인 | 떠나기 전에 만든 `state` 값이 돌아온 값과 같을 때만 이어 갑니다 |
| AI 답 다루기 | AI가 제안한 구간은 보호자가 확인해야 저장합니다. 점수는 서버가 다시 계산한 값만 보여 줍니다 |
| 직접 만든 그래프 | 라이브러리 없이 SVG로 그려 용량을 줄이고, 추세는 표로도 볼 수 있게 했습니다 |

원리와 비교한 방법, 측정값은 백엔드 레포의 [기술 보고서](https://github.com/yoorym-kim/danyeoolgae/blob/main/docs/tech-report.md)에, 전체 구조와 ERD는 [백엔드 README](https://github.com/yoorym-kim/danyeoolgae#시스템-구조)에 있습니다.

## 디자인

- 연한 라일락 배경에 반투명한 상자와 직접 만든 3D 캐릭터를 씁니다. 사진이 없는 반려동물은 견종에 맞는 캐릭터로 보여 줍니다.
- 그래프는 라이브러리 없이 만들었고 데이터마다 모양이 다릅니다: 불안지수 눈금, 행동별 시간 줄, 평소와 겹쳐 보는 방사형, 머문 곳 원 그래프, 추세 선.
- 등급은 색과 함께 기호·글자로 구분하고, 기기에서 움직임 줄이기를 켜면 캐릭터가 멈춥니다.
- 비교한 안과 정한 이유는 [이슈 34](https://github.com/yoorym-kim/danyeoolgae-front/issues/34)에 있습니다. 글꼴은 Pretendard(OFL 1.1)입니다.

## 보안

- `vercel.json`의 CSP로 외부 스크립트와 다른 사이트의 프레임 삽입을 막습니다. 공유 링크 주소는 외부로 넘기지 않고 검색에도 노출하지 않습니다.
- 액세스 토큰은 메모리에만 두고, 탭끼리 순서를 맞춰 토큰을 재발급합니다. 이미 바꾼 토큰을 다시 보내면 서버가 도용으로 보기 때문입니다.
- 결정한 이유와 한계는 [백엔드 레포 이슈 33](https://github.com/yoorym-kim/danyeoolgae/issues/33)에 있습니다.

## 문제 해결

| 문제 | 해결 |
|---|---|
| 새로 배포해도 저장된 예전 화면이 떠서 가입이 실패 | 화면을 연 직후에만 새 버전으로 바꾼다. 영상을 올리던 탭은 끊지 않는다 ([이슈 20](https://github.com/yoorym-kim/danyeoolgae-front/issues/20)) |
| 화면을 오래 열어 두면 401이 되풀이됨 | 토큰이 만료되기 30초 전에 미리 새로 받는다 ([이슈 23](https://github.com/yoorym-kim/danyeoolgae-front/issues/23)) |

백엔드와 학습까지 모은 기록은 [문제 해결 모음](https://github.com/yoorym-kim/danyeoolgae/blob/main/docs/troubleshooting.md)에 있습니다.

## 폴더 구성

| 폴더 | 역할 |
|---|---|
| `src/pages` | 라우트 단위 화면 |
| `src/components` | 재사용 UI |
| `src/constants` | 상수·라우트 |
| `src/hooks` | 커스텀 훅 |
| `src/lib` | API 클라이언트 등 외부 연동 |
| `src/providers` | 전역 Provider |
| `src/stores` | Zustand 스토어 |
| `src/types` | 타입 |
| `src/utils` | 순수 함수 |

## 실행

```bash
npm install
npm run dev
npm test          # 함수와 화면 테스트
npm run coverage  # 테스트 커버리지
```

개발 서버는 `/api` 요청을 `localhost:8080`(백엔드)으로 전달합니다. 처음부터 따라 하는 방법은 [이슈 13](https://github.com/yoorym-kim/danyeoolgae-front/issues/13)에 있습니다.

## 왜 Vite인가

로그인 후 화면 중심이라 SEO가 필요 없고, 서버가 이미 Spring이라 Next.js는 서버를 하나 더 두게 됩니다. 영상은 브라우저가 S3로 직접 올립니다. 자세한 근거는 [백엔드 레포 이슈](https://github.com/yoorym-kim/danyeoolgae/issues/3)에 있습니다.
