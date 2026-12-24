# Running Apache Karavan with Torana Connect

Apache Karavan runs as a separate containerized application and is exposed inside **Torana Connect → Apache Karavan** (`/connect/karavan`) through an embedded `<iframe>`.

> **Note:** Cloud preview sandboxes without Docker or Java cannot spawn the Karavan container directly. Run Karavan locally or in your Kubernetes/Docker environment using the commands below, then point Torana Connect to its URL.

## Option 1 — Docker Compose (recommended)

```bash
docker compose -f karavan/docker-compose.yml up -d
```

By default, Karavan listens on **http://localhost:8081**.

Override the port or Torana origin if needed:

```bash
KARAVAN_PORT=8081 TORANA_ORIGIN=http://localhost:3000 docker compose -f karavan/docker-compose.yml up -d
```

## Option 2 — Single Docker Command

```bash
docker run -d \
  --name torana-apache-karavan \
  -p 8081:8080 \
  -e KARAVAN_ENVIRONMENT=dev \
  -e KARAVAN_RUNTIMES=camel-main,spring-boot,quarkus \
  -e QUARKUS_HTTP_CORS_ENABLED=true \
  -e QUARKUS_HTTP_CORS_ORIGINS=http://localhost:3000 \
  ghcr.io/apache/camel-karavan:4.8.1
```

## Connect Torana UI to Karavan

1. Copy `.env.example` to `.env.local` and set:
   ```env
   VITE_KARAVAN_URL="http://localhost:8081"
   ```
   Or update the URL at runtime in **Torana Connect → Platform Settings → Apache Karavan URL**.

2. If your reverse proxy adds `X-Frame-Options: DENY` or a restrictive CSP, either:
   - Set `VITE_KARAVAN_PROXY_TARGET="http://localhost:8081"` and `VITE_KARAVAN_URL="/karavan"` so Vite serves Karavan under the same origin during development, **or**
   - Configure your ingress/proxy to return:
     ```
     Content-Security-Policy: frame-ancestors 'self' https://your-torana-host
     ```

3. Restart or reload Torana Connect and open **Application Management → Apache Karavan**.
