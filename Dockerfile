# Build static SPA, then serve with nginx (history-fallback for React Router).
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Build-time Vite env (baked into the bundle).
# Empty VITE_API_BASE_URL ⇒ same-origin requests; nginx proxies /api and /ws.
ARG VITE_API_BASE_URL=
ARG VITE_USE_MOCKS=false
ARG VITE_TELEGRAM_BOT_URL=
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_USE_MOCKS=$VITE_USE_MOCKS \
    VITE_TELEGRAM_BOT_URL=$VITE_TELEGRAM_BOT_URL

RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s --retries=5 \
  CMD wget -qO- http://127.0.0.1/healthz || exit 1
