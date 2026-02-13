FROM node:20-slim

RUN apt-get update && apt-get install -y procps && rm -rf /var/lib/apt/lists/*

RUN npm install -g pnpm
WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./

COPY apps/common/package.json ./apps/common/
RUN pnpm install --filter common... --frozen-lockfile
COPY apps/common ./apps/common
RUN pnpm --filter common build

COPY apps/user-service/package.json ./apps/user-service/
RUN pnpm install --filter user-service... --frozen-lockfile
COPY apps/user-service ./apps/user-service
RUN pnpm --filter user-service build

CMD ["pnpm", "--filter", "user-service", "start:dev"]