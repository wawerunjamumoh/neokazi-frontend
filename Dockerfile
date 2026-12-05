# syntax=docker/dockerfile:1

# ---- Build stage -----------------------------------------------------------
FROM node:22-alpine AS build
WORKDIR /app

# Dependencies first so this layer is cached when only source changes.
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .

# The API URL is compiled into the bundle. Override it per environment:
#   docker build --build-arg API_URL=https://api.example.com/api/v1 .
ARG API_URL
RUN if [ -n "$API_URL" ]; then \
      sed -i "s|apiUrl: '.*'|apiUrl: '$API_URL'|" src/environments/environment.ts; \
    fi

RUN npm run build -- --configuration production

# ---- Runtime stage ---------------------------------------------------------
# The SSR entry bundles its server dependencies (express, compression), so the
# final image only needs the build output and a Node runtime.
FROM node:22-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production \
    PORT=4000

COPY --from=build --chown=node:node /app/dist/neokazi-frontend ./dist/neokazi-frontend

USER node
EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 4000) + '/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "dist/neokazi-frontend/server/server.mjs"]
