FROM node:22-alpine AS build

WORKDIR /app

COPY package.json ./
RUN npm install --no-package-lock

COPY . .

# These Vite variables are embedded in the static build at image-build time.
ARG VITE_USE_MOCKS=true
ARG VITE_API_BASE_URL=http://localhost:8080
ARG VITE_OAUTH_BASE_URL=
ARG VITE_API_CREDENTIALS=include
ARG VITE_API_TIMEOUT_MS=15000
ARG VITE_CONSOLE_ENV=Production

ENV VITE_USE_MOCKS=${VITE_USE_MOCKS} \
    VITE_API_BASE_URL=${VITE_API_BASE_URL} \
    VITE_OAUTH_BASE_URL=${VITE_OAUTH_BASE_URL} \
    VITE_API_CREDENTIALS=${VITE_API_CREDENTIALS} \
    VITE_API_TIMEOUT_MS=${VITE_API_TIMEOUT_MS} \
    VITE_CONSOLE_ENV=${VITE_CONSOLE_ENV}

RUN npm run build

FROM nginx:alpine AS runtime

ENV API_PROXY_TARGET=http://host.docker.internal:8080 \
    NGINX_ENVSUBST_FILTER=^API_PROXY_TARGET$

COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -q -O /dev/null http://127.0.0.1/healthz || exit 1
