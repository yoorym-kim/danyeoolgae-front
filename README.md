# 🐶 다녀올개! — 프론트엔드

외출 중 집에서 찍은 영상을 올리면 반려견의 행동을 분석해 외출마다 불안지수 리포트를 보여 주는 웹앱(PWA)입니다. 백엔드와 분석 워커는 [danyeoolgae](https://github.com/yoorym-kim/danyeoolgae)에 있습니다.

### ☘️ Tech Stack
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat&logo=vercel&logoColor=white)

React 19, Vite, TypeScript, React Router, TanStack Query, Zustand, Tailwind CSS, vite-plugin-pwa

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
