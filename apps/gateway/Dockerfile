FROM node:20-slim

RUN apt-get update && apt-get install -y procps curl && rm -rf /var/lib/apt/lists/*

RUN npm install -g pnpm
WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./

COPY apps/common/package.json ./apps/common/
RUN pnpm install --filter common... --frozen-lockfile
COPY apps/common ./apps/common
RUN pnpm --filter common build

COPY apps/gateway/package.json ./apps/gateway/
RUN pnpm install --filter gateway... --frozen-lockfile
COPY apps/gateway ./apps/gateway
RUN pnpm --filter gateway build

CMD ["pnpm", "--filter", "gateway", "start:dev"]