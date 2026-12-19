# Torana Identity Console

Enterprise IAM administration console built with React, TypeScript, Vite, Tailwind CSS, and TanStack Query. All UI modules communicate exclusively through a centralized service adapter layer prepared for a Spring Boot REST backend.

## Quick Start

```bash
npm install
npm run dev
```

By default (`VITE_USE_MOCKS="true"`), the UI runs against an in-memory mock store (`src/mocks/iamStore.ts`) so every module can be explored immediately.

---

## Backend API Configuration Guide

A backend developer can switch the frontend to a real API in **two steps**:

### 1. Configure Environment Variables

Copy `.env.example` to `.env.local` and update the API settings:

#### Option A: Direct CORS connection (Spring Boot on port 8080)

```env
VITE_USE_MOCKS="false"
VITE_API_BASE_URL="http://localhost:8080/api"
VITE_API_CREDENTIALS="include"
```

#### Option B: Vite Dev Proxy (zero CORS setup during local dev)

```env
VITE_USE_MOCKS="false"
VITE_API_BASE_URL="/api"
VITE_DEV_PROXY_TARGET="http://localhost:8080"
VITE_API_CREDENTIALS="include"
```

When `VITE_DEV_PROXY_TARGET` is set, `vite.config.ts` proxies `/api/*` and `/oauth2/*` requests directly to your backend server.

---

### 2. Customize Endpoint Routes & Headers (`src/config/apiConfig.ts`)

All backend paths, base URLs, timeouts, and header hooks live in a single file: **`src/config/apiConfig.ts`**.

- Update `API_ENDPOINTS` if your backend controller paths differ.
- If your backend uses `Authorization: Bearer <token>` or custom tenant headers instead of HttpOnly BFF cookies, register a dynamic header provider at app startup (e.g., in `src/main.tsx`):

```ts
import { registerAuthHeaderProvider } from '@/src/config/apiConfig';

registerAuthHeaderProvider(() => {
  const token = sessionStorage.getItem('access_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
});
```

---

## REST Endpoint Contracts

TypeScript request/response contracts are defined in `src/types/auth.ts`, `src/types/organization.ts`, `src/types/iam.ts`, and `src/types/api.ts`.

| Module | Method | Default Path (`API_ENDPOINTS`) |
| --- | --- | --- |
| Auth Session | `GET` | `/v1/auth/session` |
| Local Login / Register / Logout | `POST` | `/v1/auth/login`, `/v1/auth/register`, `/v1/auth/logout` |
| OAuth2 Redirect | `GET` (browser) | `/oauth2/authorization/{provider}` |
| Dashboard Summary | `GET` | `/v1/dashboard/overview` |
| Organizations | `GET`, `POST` | `/v1/organizations` |
| Users | `GET`, `POST` | `/v1/users` |
| User Update / Toggle Status | `PUT`, `POST` | `/v1/users/{id}`, `/v1/users/{id}/toggle-status` |
| User Roles & Effective Permissions | `PUT`, `GET` | `/v1/users/{id}/roles`, `/v1/users/{id}/effective-permissions` |
| Roles | `GET`, `POST`, `PUT` | `/v1/roles`, `/v1/roles/{id}` |
| Permissions | `GET`, `POST` | `/v1/permissions` |
| OAuth App Registrations | `GET`, `POST` | `/v1/oauth-apps` |
| Add OAuth App Scopes | `POST` | `/v1/oauth-apps/{id}/scopes` |
| Identity Providers | `GET`, `POST`, `PUT` | `/v1/identity-providers`, `/v1/identity-providers/{id}` |
| Test Provider Connectivity | `POST` | `/v1/identity-providers/{id}/test-connectivity` |
| Playground Local Login | `POST` | `/v1/playground/local-login` |
| Playground GitHub OAuth | `POST` | `/v1/playground/oauth/github/authorize`, `/v1/playground/oauth/github/callback` |
| Playground Protected API | `POST` | `/v1/playground/protected-call` |

> **Security Note on Secrets:** `IdentityProviderConfig` (`src/types/iam.ts`) intentionally exposes only `hasClientSecret: boolean`. Backend read endpoints should never return stored OAuth client secrets.
