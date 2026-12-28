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
- 연한 라일락 배경 위에 반투명한 흰 상자를 얹고 3D 캐릭터를 둔다. 정한 이유와 비교한 안은 이슈 34. 배경에 무늬(점, 궤도, 비눗방울)를 넣지 않는다.
- 색과 공통 모양(`btn`, `btn-soft`, `btn-line`, `btn-small`, `btn-tool`, `card`, `card-link`, `inset`, `tag`, `field`, `chip`, `segment`, `title`, `heading`, `bar`, `modal`, `popover`, `pick`, `glass`)은 `src/index.css`에서만 정한다. 화면에서 Tailwind 기본 색(`gray-500` 등)을 쓰지 않는다.
- 색 역할: ink 글자와 주요 버튼, muted 보조 글자, violet 막대·선택(글자에는 violet-deep), lilac 옅은 바탕, sky 캐릭터 뒤 바탕. calm·mild·anxious는 `안정`·`경미`·`불안` 등급에만 쓰고 글자는 짝이 되는 `-ink`를 쓴다. 행동은 `act-*`, 추세 선은 `line-*`, 구역은 `zone-*`(`utils/zones.ts`의 `zoneColor`)를 쓴다.
- 뒤를 흐리는 효과(`glass`)는 메뉴에만 쓴다. 상자에 쓰면 휴대폰에서 스크롤이 느려져 투명도만 준다.
- 로그인 전 화면은 `AuthLayout`, 처음 입력 화면은 `WelcomeLayout`을 쓴다. 처음 입력 화면의 상자는 내용만큼 늘어나고 스크롤은 화면이 맡는다(상자 안에서 스크롤하지 않는다). 입력이 적은 화면은 상자 없이 그린다(`plain`). 필수 칸은 이름을 굵게 쓰고 `*`를 붙인다.
- 제목 글꼴(`font-display`, Pretendard ExtraBold)은 화면 제목·소제목·이름·큰 숫자에만 쓰고, 버튼·본문·입력칸에는 쓰지 않는다.
- 로고는 `Logo`를 쓴다. 첫 화면은 캐릭터가 있는 큰 로고, 메뉴처럼 좁은 곳은 글자만(`small`). 큰 로고 옆에는 다른 캐릭터를 두지 않는다. 앱 아이콘과 공유 미리보기(`public/`)도 같은 그림이다.
- 캐릭터는 `Character`(움직이는 webp, 움직임 줄이기를 켜면 멈춘 그림), 사진이 없는 아이의 얼굴은 `PetAvatar`(종과 견종별 그림은 `utils/pet.ts`의 `petLook`), 그 아이를 나타내는 전신 그림은 `PetCharacter`를 쓴다.
- 아이를 보여 주거나 고르는 자리는 둥근 얼굴 아래에 이름을 적는 모양으로 통일한다. 보여 주기는 `PetTag`, 하나 고르기는 `PetChips`, 여럿 고르기는 `PetPick`이다. 고른 아이는 테두리 색과 체크 표시를 함께 쓴다.
- 다음 외출 제안과 홈의 추세는 메모지(`memo`, 레몬빛 `note` 바탕에 하늘색 `note-line` 줄)에 둔다. 홈의 `함께 사는 친구들`은 세 마리부터 낮은 카드(`PetMiniCard`)로 줄이고 여섯 마리까지만 보여 준다.
- 캐릭터 그림은 직접 만든 것이고 `src/assets/characters`에 둔다. 불러오는 동안에는 `Loading`, 글자 옆 작은 자리에는 `Spinner`를 쓴다.
- 고양이 그림은 장식과, 고양이로 등록된 아이를 나타내는 자리에만 쓴다. 고양이 분석은 시험 기능이라 등록 화면과 고양이 리포트에서 `CatNotice`를 빼지 않는다(백엔드 이슈 26).
- 그래프는 데이터에 맞춰 모양을 다르게 한다: 불안지수는 눈금(`ScoreGauge`), 시간 흐름은 행동마다 한 줄(`Timeline`, 추정한 시간은 빗금 `hatch`), 행동 지표는 평소와 겹친 방사형(`MetricRadar`), 머문 곳은 구역 그림과 원 그래프(`ZoneStayDonut`), 추세는 눈금이 있는 선(`LineChart`), 비율의 추세는 기둥(`ColumnChart`). 그래프의 값은 글자나 표로도 읽을 수 있게 한다.
- 메뉴와 화면에서 `우리 아이` 대신 `반려동물`, `프로필`이라고 쓴다. 함께 쓰는 사람은 `가족` 대신 `우리집`, `함께하는 분`이라고 쓴다(가족이 아니어도 함께 키운다). 홈의 카드 묶음 제목만 `함께 사는 친구들`이다. `진척` 대신 `추세`라고 쓴다.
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
