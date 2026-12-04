import { defineConfig } from 'prisma/config';

// Prisma CLI는 .env를 자동으로 읽지 않으므로 Node 기본 기능으로 불러온다.
try {
  process.loadEnvFile();
} catch {
  // .env가 없으면 이미 설정된 환경변수(CI, 배포 서버)를 그대로 쓴다.
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
