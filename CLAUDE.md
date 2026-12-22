# 다녀올개! 프론트 — Claude 작업 규칙

백엔드·워커는 별도 레포 `danyeoolgae`. 이 레포는 React 19 + Vite + TypeScript PWA(Vercel 배포)다. 스택 선택 근거: danyeoolgae 레포 이슈 3.

## 구조
`src/{pages, components, constants, hooks, lib, providers, stores, types, utils}`. 서버 데이터는 TanStack Query, 클라이언트 상태는 Zustand, 라우팅은 React Router, 스타일은 Tailwind. API 호출은 `lib/api`만 거친다.

## 규칙
- API 응답 형식은 `{"code","message","data"}`, 경로는 `/api/v1`. 요청·응답 타입은 백엔드 OpenAPI에서 생성한다(`npm run gen:api`, 백엔드를 `localhost:8080`에 띄운 상태). 생성 파일 `src/types/openapi.d.ts`는 직접 고치지 않는다.
- 액세스 토큰은 메모리(zustand)에만 둔다. 리프레시 토큰만 localStorage에 두며(서버가 회전·해시 저장), 401이면 한 번만 재발급해 재시도한다.
- 비밀 값(`.env`)은 커밋하지 않는다. 새 환경 변수는 `.env.example`에 키만 추가한다.
- 브랜치: `main` 직접 푸시 금지(초기 뼈대 제외), `feat/기능명`, `fix/버그명`. 커밋 접두사 `feat:` `fix:` `docs:` `style:` `refactor:`.
- 진단·치료·약물 안내 문구를 만들지 않는다. 불안지수는 그 아이의 평소 대비 상대 지표다.

## 커밋 작성자
- 커밋 작성자는 레포 주인(`yoorym-kim`)이다. `git config user.email`은 `twilight99me@gmail.com`(noreply 주소는 쓰지 않는다).
- Claude가 쓴 커밋에는 메시지 끝에 `Co-Authored-By: Claude <noreply@anthropic.com>` 한 줄만 붙인다(Contributors에 yoorym-kim과 Claude만 표시). 모델 이름·버전, 세션 링크(`Claude-Session`), 다른 공동 작성자는 넣지 않는다.

## 오케스트레이션
이 레포는 프론트 세션(Sonnet) 하나가 맡는다. 세션 구성, 모델을 올리는 조건, 계약 흐름은 백엔드 레포 `docs/orchestration.md`를 따른다. 계약(API) 변경이 필요하면 만들어 쓰지 말고 조율자(Opus)에게 먼저 보고한다.
