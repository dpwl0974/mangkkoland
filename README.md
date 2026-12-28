# 🐕 망꼬랜드 (MangkkoLand)

모든 사람에게 잭러셀테리어 한 마리씩 — **윤망꼬1, 윤망꼬2, 윤망꼬3 …**
강아지를 키우고, 다른 사람들과 함께 산책하는 2D 픽셀 웹 메타버스.

## 주요 기능 (예정)

- 로그인 없이 게스트로 바로 공원 산책
- 로그인하면 나만의 윤망꼬N 분양 (희귀한 **찐망꼬 무늬** 뽑기 ✨)
- 다른 사람들과 같이 산책하기, 채팅, 망꼬끼리 냄새 맡기 인사
- 밥 주기, 놀아주기, 꾸미기
- 망꼬 신전, AI 망꼬와 대화하기

## 기술 스택

| 영역 | 기술 |
|---|---|
| 클라이언트 | TypeScript, Phaser, React, Vite, Tailwind CSS |
| 서버 | Node.js, Colyseus, Express, Prisma |
| DB | PostgreSQL, Redis |
| 배포 | Vercel, Fly.io, Supabase |

## 로컬 실행

### 필요한 도구

| 도구 | 버전 | 비고 |
|---|---|---|
| Node.js | 22 이상 (권장 24) | `.nvmrc` 참고 |
| pnpm | 12.16.1 | `corepack enable pnpm`으로 설치 |
| Docker Desktop | 최신 | 로컬 Postgres·Redis 실행용 |

### 처음 한 번

```bash
# 1. 라이브러리 설치 (Prisma 클라이언트도 함께 생성됨)
pnpm install

# 2. 서버 환경변수 파일 만들기
cp apps/server/.env.example apps/server/.env

# 3. DB 띄우기
docker compose up -d

# 4. DB 테이블 만들기
pnpm --filter @mangkkoland/server db:migrate
```

### 실행

```bash
pnpm dev
```

| 주소 | 내용 |
|---|---|
| http://localhost:5173 | 게임 화면 (클라이언트) |
| http://localhost:2567/health | 서버·DB 상태 확인 |

끄기: 터미널에서 `Ctrl + C`, DB는 `docker compose down`

### 자주 쓰는 명령어

| 명령어 | 설명 |
|---|---|
| `pnpm dev` | 클라이언트·서버 동시 실행 |
| `pnpm lint` | 코드 규칙 검사 (ESLint) |
| `pnpm format` | 코드 포맷 자동 정리 (Prettier) |
| `pnpm typecheck` | 전체 타입 검사 |
| `pnpm --filter @mangkkoland/server db:migrate` | 스키마 변경을 DB에 반영 |
| `pnpm --filter @mangkkoland/server db:studio` | 브라우저에서 DB 데이터 보기 |

## 폴더 구조

```
mangkkoland/
├─ apps/
│  ├─ client/           # 게임 화면 (Phaser + React + Vite)
│  │  └─ src/game/      #   Phaser 씬, 게임 설정
│  └─ server/           # 실시간·API 서버 (Colyseus + Express)
│     ├─ prisma/        #   DB 스키마, 마이그레이션
│     └─ src/rooms/     #   Colyseus 방 (ParkRoom 등)
├─ packages/
│  └─ shared/           # 클라이언트·서버 공용 코드 (타입, 상수)
├─ art/                 # 스프라이트 시안 등 원본 에셋
├─ docker-compose.yml   # 로컬 Postgres·Redis
└─ pnpm-workspace.yaml  # 모노레포 패키지 목록
```

## 기여 방법

이슈 → 브랜치 → PR → Squash Merge 흐름으로 작업합니다.
커밋 템플릿 등록: `git config commit.template .gitmessage.txt`
