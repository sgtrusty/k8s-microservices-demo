FROM node:20-slim

RUN apt-get update && apt-get install -y procps && rm -rf /var/lib/apt/lists/*
RUN npm install -g pnpm

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./

COPY apps/common/package.json ./apps/common/
RUN pnpm install --filter common... --frozen-lockfile
COPY apps/common ./apps/common
RUN pnpm --filter common build

COPY apps/auth-service/package.json ./apps/auth-service/
RUN pnpm install --filter auth-service... --frozen-lockfile
COPY apps/auth-service ./apps/auth-service
RUN pnpm --filter auth-service build

CMD ["pnpm", "--filter", "auth-service", "start:dev"]