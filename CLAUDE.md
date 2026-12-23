# 다녀올개! 프론트 — Claude 작업 규칙

백엔드·워커는 별도 레포 `danyeoolgae`. 이 레포는 React 19 + Vite + TypeScript PWA(Vercel 배포)다. 스택 선택 근거: danyeoolgae 레포 이슈 3.

## 구조
`src/{pages, components, constants, hooks, lib, providers, stores, types, utils}`. 서버 데이터는 TanStack Query, 클라이언트 상태는 Zustand, 라우팅은 React Router, 스타일은 Tailwind. API 호출은 `lib/api`만 거친다.

## 실행
- `npm install`, `npm run dev`(http://localhost:5173, `/api`는 `localhost:8080`으로 전달). 시연 데이터는 백엔드 레포의 `infra/local-demo.mjs`로 채운다.
- 푸시 전 확인: `npm run lint`, `npm test`, `npm run build`.

## 건드리지 않는 것
- `src/types/openapi.d.ts`(생성 파일), `.env`, `main` 이력(강제 푸시 금지).

## 라이브러리
- 쓴다: React Router, TanStack Query, Zustand, Tailwind, vite-plugin-pwa.
- 쓰지 않는다: Next.js, 별도 차트·UI 라이브러리(그래프는 직접 만든 컴포넌트를 쓴다). 새 라이브러리는 이유를 이슈나 PR에 적고 추가한다.

## 디자인
- 부드러운 점(픽셀) 그림에 라벤더·버터 옐로·아이보리 조합을 쓴다. 정한 이유와 비교한 안은 이슈 18.
- 색과 공통 모양(`btn`, `btn-soft`, `btn-line`, `btn-small`, `card`, `field`, `chip`, `title`, `section-title`, `heading`, `notepad`, `bar`, `mark`, `pixel-box`, `pixel-clip`)은 `src/index.css`에서만 정한다. 화면에서 Tailwind 기본 색(`gray-500` 등)과 `rounded-*`를 쓰지 않는다.
- 색 역할: ink 글자와 점 테두리, lavender 강조 바탕(`on-lavender`)과 현재 메뉴, lavender-soft 옅은 바탕, grape 막대·선택, butter 주요 버튼과 `mark`, muted 보조 글자, ivory 화면 바탕. mint·butter-soft·peach는 `안정`·`경미`·`불안` 등급에 쓴다. butter 위 글자는 흰색이 아니라 ink를 쓴다.
- 구역은 `pixel-box`(계단 모서리 테두리)로 나눈다. 굵기 `--px`, 바탕 `--fill`, 테두리 `--frame`, 아래 그림자 `--drop`으로 정한다. 테두리가 상자 밖으로 나가므로 이웃 상자와 간격을 5 이상 둔다. 로그인 전 화면의 폼은 흰 카드에 넣지 않고 입력칸만 두 줄 테두리로 구분한다.
- 입력 중인 칸은 검은 바깥 선 대신 테두리 색으로 표시한다(라벤더 바탕은 흰색, 흰 상자는 grape). 필수 칸은 이름을 굵게 쓰고 `*`를 붙인다. 처음 입력 화면은 `WelcomeLayout`을 쓰고 흰 상자 크기를 내용에 따라 바꾸지 않는다.
- 점 글꼴(`font-display`, 갈무리11 Bold)은 화면 제목·큰 숫자·로고에만 쓰고, 소제목·버튼·본문·입력칸은 Pretendard를 쓴다.
- 점 그림은 글자 격자로 적는다: 아이콘 `components/common/iconPixels.ts`(12×12), 얼굴·발자국 `petPixels.ts`, 집 안 장면 `scenePixels.ts`(움직임은 `utils/homeScene.ts`). 장면의 동물은 머리가 크고 몸이 작은 인형 모양에 갈색 테두리로 그린다. 로고 말풍선은 주인이 하는 말이라 꼬리가 문을 향한다(`LogoScene`). 디자인 전면 수정은 이슈 34에서 한다. 기다리는 동안에는 `Loading`이나 `PawTrail`, 글자 옆 작은 자리에는 `Spinner`를 쓴다. 움직임은 `motion-reduce`에서 멈추거나 느리게 한다.
- 고양이는 장식 그림에만 나온다. 고양이를 분석한다는 문구는 쓰지 않는다(백엔드 이슈 26).
- 리포트의 묶음은 `Section`을 써서 제목을 흰 상자 위에 둔다. 그래프는 묶음마다 모양을 다르게 한다: 시간 흐름은 띠, 행동 지표는 편안~불안 눈금, 머문 곳은 구역 그림과 발자국.
- 메뉴와 화면에서 `우리 아이` 대신 `반려동물`, `프로필`이라고 쓴다. 홈의 카드 묶음 제목만 `함께 사는 친구들`이다.
- 상태는 색만으로 구분하지 않고 기호나 글자를 함께 쓴다. 아이콘은 `components/common/Icon`.

## 규칙
- API 응답 형식은 `{"code","message","data"}`, 경로는 `/api/v1`. 요청·응답 타입은 백엔드 OpenAPI에서 생성한다(`npm run gen:api`, 백엔드를 `localhost:8080`에 띄운 상태). 생성 파일 `src/types/openapi.d.ts`는 직접 고치지 않는다.
- 액세스 토큰은 메모리(zustand)에만 둔다. 리프레시 토큰만 localStorage에 두며(서버가 회전·해시 저장), 401이면 한 번만 재발급해 재시도한다.
- 비밀 값(`.env`)은 커밋하지 않는다. 새 환경 변수는 `.env.example`에 키만 추가한다.
- 브랜치: `main` 직접 푸시 금지(초기 뼈대 제외), `feat/기능명`, `fix/버그명`. 커밋 접두사 `feat:` `fix:` `docs:` `style:` `refactor:`만 쓴다(`chore:`는 쓰지 않는다). 제목은 한 줄로 무엇을 왜 바꿨는지 적는다.
- 작업 순서: `git switch main` → `git pull` → `git switch -c feat/기능명` → 커밋 → 푸시 → PR → 레포 주인이 확인하고 머지. 이슈와 PR의 제목, 양식, 담당자, 라벨, Type, 리뷰어는 백엔드 레포 `docs/convention.md`를 따른다.
- 진단·치료·약물 안내 문구를 만들지 않는다. 불안지수는 그 아이의 평소 대비 상대 지표다.

## 커밋 작성자
- 커밋 작성자는 레포 주인(`yoorym-kim`)이다. `git config user.email`은 `twilight99me@gmail.com`(noreply 주소는 쓰지 않는다).
- Claude가 쓴 커밋에는 메시지 끝에 `Co-Authored-By: Claude <noreply@anthropic.com>` 한 줄만 붙인다(Contributors에 yoorym-kim과 Claude만 표시). 모델 이름·버전, 세션 링크(`Claude-Session`), 다른 공동 작성자는 넣지 않는다.

## 오케스트레이션
이 레포는 프론트 세션(Sonnet) 하나가 맡는다. 세션 구성, 모델을 올리는 조건, 계약 흐름은 백엔드 레포 `docs/orchestration.md`를 따른다. 계약(API) 변경이 필요하면 만들어 쓰지 말고 조율자(Opus)에게 먼저 보고한다.
