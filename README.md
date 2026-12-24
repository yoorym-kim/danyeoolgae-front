# 🐶 다녀올개! — 프론트엔드

외출 중 집에서 찍은 영상을 올리면 반려동물의 행동을 분석해 외출마다 불안지수 리포트를 보여 주는 웹앱(PWA)입니다. https://danyeoolgae-front.vercel.app 에 배포되어 있습니다. 백엔드와 분석 워커는 [danyeoolgae](https://github.com/yoorym-kim/danyeoolgae)에 있습니다.

### ☘️ Tech Stack
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat&logo=vercel&logoColor=white)

React 19, Vite, TypeScript, React Router, TanStack Query, Zustand, Tailwind CSS, vite-plugin-pwa

![홈 화면](docs/screen-home.webp)

| 휴대폰 홈 | 세션 리포트 | 추세 |
|---|---|---|
| ![휴대폰 홈 화면](docs/screen-mobile.webp) | ![세션 리포트 화면](docs/screen-report.webp) | ![불안지수 추세 화면](docs/screen-progress.webp) |

<sub>화면의 기록은 지어낸 시연 데이터입니다.</sub>

## 화면

| 화면 | 내용 |
|---|---|
| 로그인, 회원가입 | 가입한 뒤 반려동물 등록과 닉네임 입력으로 이어짐. 이메일 확인과 카카오 로그인은 서버에 설정을 넣으면 나타남 |
| 홈 | 아이별 최근 등급과 최근 외출의 요약, 외출 기록, 불안지수 추세 |
| 영상 올리기 | 최대 5GB를 나눠 올리고, 끊기면 이어서 올림. 올릴 영상의 화면에서 구역을 확인하고, 분석 진행률을 표시 |
| 외출 기록, 세션 리포트 | 불안지수, 시간 흐름, 평소와의 비교, 근거 장면 재생, 머문 곳, 다음 외출 제안. 쉬운 설명(Claude API)은 서버에 설정했을 때만 |
| 추세 | 불안지수, 안정 비율, 불안 시작 시점의 주·일 단위 그래프 |
| 카메라/구역 관리 | 영상 화면 위에 현관, 러그 같은 구역을 그림 |
| 반려동물 프로필 | 사진, 정보 등록·수정·삭제. 여러 마리 가능 |
| 전문가 공유 | 기간 리포트와 만료되는 링크. 받은 사람은 로그인 없이 열람 |
| 알림 | 분석 완료·실패, 평소와 크게 달라진 기록 |
| 내 계정 | 영상·개인정보 보관 안내, 회원 탈퇴 |

휴대폰과 넓은 화면을 모두 지원합니다.

## 디자인

- 연한 라일락 배경에 반투명한 상자와 직접 만든 3D 캐릭터를 씁니다. 사진이 없는 반려동물은 견종에 맞는 캐릭터로 보여 줍니다.
- 그래프는 라이브러리 없이 만들었고 데이터마다 모양이 다릅니다: 불안지수 눈금, 행동별 시간 줄, 평소와 겹쳐 보는 방사형, 머문 곳 원 그래프, 추세 선.
- 등급은 색과 함께 기호·글자로 구분하고, 기기에서 움직임 줄이기를 켜면 캐릭터가 멈춥니다.
- 비교한 안과 정한 이유는 [이슈 34](https://github.com/yoorym-kim/danyeoolgae-front/issues/34)에 있습니다. 글꼴은 Pretendard와 나눔스퀘어라운드(OFL 1.1)입니다.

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
npm test      # 단위 테스트
```

개발 서버는 `/api` 요청을 `localhost:8080`(백엔드)으로 전달합니다.

## 왜 Vite인가

로그인 후 화면 중심이라 SEO가 필요 없고, 서버가 이미 Spring이라 Next.js는 서버를 하나 더 두게 됩니다. 영상은 브라우저가 S3로 직접 올립니다. 자세한 근거는 [백엔드 레포 이슈](https://github.com/yoorym-kim/danyeoolgae/issues/3)에 있습니다.
