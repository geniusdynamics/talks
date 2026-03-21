# ── Build ──────────────────────────────────────────────────────────────────────
FROM node:25-slim AS build

RUN npm install -g pnpm

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

# ── Production ────────────────────────────────────────────────────────────────
FROM node:25-slim

RUN groupadd -r app && useradd -r -g app -d /app -s /sbin/nologin app

WORKDIR /app

COPY --from=build --chown=app:app /app/.output .output

ENV HOST=0.0.0.0
ENV PORT=3000

USER app

EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
