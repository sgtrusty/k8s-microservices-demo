FROM node:20-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/common/package.json ./apps/common/
RUN pnpm install --filter common... --frozen-lockfile
COPY apps/web-app/package.json ./apps/web-app/
RUN pnpm install --filter web-app

FROM deps AS dev
WORKDIR /app
ENV NODE_ENV=development
ENV NEXT_TELEMETRY_DISABLED=1

COPY apps/common ./apps/common
RUN pnpm --filter common build

COPY apps/web-app ./apps/web-app
CMD ["pnpm", "--filter", "web-app", "start:dev"]