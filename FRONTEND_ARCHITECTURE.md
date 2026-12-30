# Torana Frontend Architecture

## 1. Overview

Torana Identity Console is a browser-based administrative application for identity and access management. It is built with React, TypeScript, Vite, React Router, TanStack Query, and Tailwind CSS.

The frontend is organized as a layered application:

- Pages compose feature-specific user interfaces.
- Layout components provide the application shell and navigation.
- Context providers manage authentication and theme state.
- Custom hooks coordinate TanStack Query and service mutations.
- Services provide a mock or HTTP implementation behind a consistent interface.
- Types define contracts shared by UI features and service responses.
- NGINX serves the production build and forwards API traffic to Spring Boot.

```mermaid
flowchart LR
    Browser[Browser] --> Router[React Router]
    Router --> Pages[Feature Pages]
    Pages --> Hooks[TanStack Query Hooks]
    Hooks --> Services[Domain Services]
    Services --> Mock[In-Memory Mock Store]
    Services --> Client[Central API Client]
    Client --> NGINX[NGINX /api Proxy]
    NGINX --> Spring[Spring Boot API]

    Auth[Auth Context] --> Router
    Theme[Theme Context] --> Pages
```

## 2. Technology Stack

| Area | Technology |
| --- | --- |
| UI framework | React 19 |
| Language | TypeScript |
| Build and dev server | Vite 8 |
| Routing | React Router 7 |
| Server-state management | TanStack React Query 5 |
| Styling | Tailwind CSS 4 |
| UI primitives | Radix-style components and Lucide icons |
| HTTP communication | Browser `fetch` API |
| Production serving | NGINX in a Docker container |
| Optional backend | Spring Boot REST API |

## 3. Application Bootstrap

The application starts in `src/main.tsx`:

1. `StrictMode` enables React development checks.
2. `App` is mounted into the `#root` element.
3. `src/index.css` loads global styles.

`src/App.tsx` creates the application providers:

1. `QueryClientProvider` manages server-state caching.
2. `ThemeProvider` manages the light/dark theme.
3. `AuthProvider` initializes the operator session.
4. `BrowserRouter` resolves application routes.

The shared `QueryClient` is configured with one automatic retry and without refetching when the browser window gains focus.

## 4. Routing and Layout

`src/App.tsx` defines public, launcher, product, and identity-console routes.

### Public routes

- `/login`
- `/signup`

### Product routes

- `/`
- `/forge`
- `/connect`
- `/discovery`
- `/events`

### Identity-console routes

- `/identity`
- `/organizations`
- `/users`
- `/roles`
- `/app-registrations`
- `/providers`
- `/jwks-hub`
- `/token-inspector`
- `/playground`
- `/profile`
- `/system-health`

`RequireAuth` checks the current operator session before allowing access to protected routes. Unauthenticated users are redirected to `/login`, with the requested path retained for later navigation.

The `AppShell` layout combines:

- A collapsible desktop sidebar.
- A mobile navigation sheet.
- A top bar.
- The nested React Router outlet.

The navigation model is centralized in `src/config/navigation.ts`.

```mermaid
flowchart TD
    App --> Providers
    Providers --> PublicRoutes[Public Routes]
    Providers --> Protected[RequireAuth]
    Protected --> Launcher[Product Launcher]
    Protected --> Console[AppShell]
    Console --> IdentityPages[Identity Feature Pages]
```

## 5. Feature Organization

The source tree separates application concerns by responsibility:

```text
src/
├── components/       Reusable UI and feature-specific components
├── config/           API and navigation configuration
├── context/          Authentication and theme providers
├── hooks/            TanStack Query hooks
├── layout/           Shell, sidebar, and top bar
├── lib/              Shared utility functions
├── mocks/            In-memory data and mock behavior
├── pages/            Route-level feature screens
├── services/         Domain-facing service adapters
└── types/            TypeScript API and domain contracts
```

A typical feature has the following flow:

```text
Page -> Hook -> Service -> API client or mock store -> Typed response
```

For example, an organizations feature uses:

- `OrganizationsPage.tsx` to render the page.
- `useOrganizations.ts` and `useCreateOrganization.ts` to manage queries and mutations.
- `organizationsService.ts` to select mock or HTTP behavior.
- `apiClient.ts` to execute real backend requests.
- `types/organization.ts` to type requests and responses.

## 6. State Management

The application uses three different state mechanisms for different needs.

### Local component state

React `useState` manages short-lived view state such as dialogs, selected rows, form fields, and navigation drawers.

### Authentication context

`AuthContext` owns the current operator session and exposes:

- Session loading state.
- Email login.
- Registration.
- OAuth provider login.
- Logout.

The session is restored through `authService.getSession()` when the provider initializes.

### Theme context

`ThemeContext` owns the light/dark mode and persists it in `localStorage`. It applies the `dark` class to the document root for Tailwind theme switching.

### Server state

TanStack Query caches domain data and tracks loading, error, and mutation state. Query keys are feature-specific, and mutations invalidate relevant queries after successful writes.

## 7. Authentication

Authentication is implemented through `src/context/AuthContext.tsx` and `src/services/authService.ts`.

Supported flows include:

- Local email login.
- Operator registration.
- Social or OAuth provider login.
- Session lookup.
- Logout.

In mock mode, session and login operations are backed by the in-memory mock store. In real API mode, the auth service uses the centralized API client.

OAuth provider authorization is initiated as a browser redirect. Other backend calls can use credentials cookies or dynamically registered authorization headers.

## 8. API Layer

`src/config/apiConfig.ts` centralizes environment configuration and endpoint paths.

The main settings are:

- `VITE_USE_MOCKS`: switches between mocks and the REST API.
- `VITE_API_BASE_URL`: sets the REST API base URL.
- `VITE_OAUTH_BASE_URL`: sets the OAuth redirect origin.
- `VITE_API_CREDENTIALS`: controls cookie credentials policy.
- `VITE_API_TIMEOUT_MS`: sets the request timeout.
- `VITE_CONSOLE_ENV`: sets the environment label.

`src/services/apiClient.ts` provides:

- URL construction for absolute and relative API bases.
- JSON request serialization.
- Configurable credentials.
- Optional dynamic authentication headers.
- Abort-based request timeouts.
- RFC-style problem detail parsing.
- Typed API responses.

Domain services contain no duplicated fetch logic. They call `apiRequest` while using the centralized endpoint registry.

```mermaid
sequenceDiagram
    participant Page
    participant Hook
    participant Service
    participant API as API Client
    participant Backend as Spring Boot

    Page->>Hook: Trigger query or mutation
    Hook->>Service: Invoke domain operation
    Service->>API: Build typed HTTP request
    API->>Backend: fetch with credentials/headers
    Backend-->>API: JSON or ProblemDetail
    API-->>Service: Typed response or ApiError
    Service-->>Hook: Result or error
    Hook-->>Page: Update UI state
```

## 9. Mock and Backend Modes

Mock mode is enabled by default for local exploration:

```env
VITE_USE_MOCKS=true
```

In this mode, domain services return delayed in-memory mock data. This allows the complete UI flow to operate without a backend.

Backend mode is enabled with:

```env
VITE_USE_MOCKS=false
VITE_API_BASE_URL=/api
VITE_API_CREDENTIALS=include
```

Relative `/api` URLs are handled by NGINX in the container or by Vite's development proxy on a local machine.

The service boundary allows a feature to change from mock data to Spring Boot REST calls without changing the page or hook implementation.

## 10. Component Design

Reusable primitives live in `src/components/ui/` and include buttons, cards, inputs, tables, sheets, separators, and skeletons.

Feature components live under folders such as:

- `components/users`
- `components/organizations`
- `components/roles`
- `components/providers`
- `components/jwks`
- `components/apps`

Pages compose these components rather than duplicating large UI structures. Dialogs and drawers represent focused workflows that modify or inspect domain entities.

## 11. Styling

Tailwind CSS is the primary styling system. Global behavior and theme variables are loaded through `src/index.css`.

The application has:

- Responsive desktop and mobile layouts.
- A collapsible sidebar.
- Light and dark themes.
- Shared status indicators and stat cards.
- Consistent enterprise console spacing and typography.

The theme context toggles the `dark` class, so Tailwind's `dark:` variants update the interface.

## 12. Build and Runtime Configuration

Vite builds the browser application into `dist/`.

The production Docker image uses a multi-stage build:

1. A Node 22 Alpine stage installs dependencies and creates the Vite production build.
2. An NGINX Alpine stage serves the static output.
3. The NGINX environment variable `API_PROXY_TARGET` controls backend proxy routing.

The Docker runtime configuration:

- Serves UI assets on port 80 inside the container.
- Supports direct navigation by falling back to `index.html` for React Router routes.
- Proxies `/api/` to the Spring backend.
- Proxies `/oauth2/` to the Spring backend.
- Serves a `/healthz` health endpoint.
- Applies cache headers to fingerprinted `/assets/` files.

```mermaid
flowchart LR
    Browser -->|Port 3000| UI[torana-ui: NGINX]
    UI -->|Static assets| Browser
    UI -->|/api| Backend[torana: Spring Boot]
    UI -->|/oauth2| Backend
    Backend --> Database[(PostgreSQL)]
```

## 13. Docker Compose Deployment

The application can be deployed alongside the Spring and PostgreSQL services through Docker Compose.

Recommended service roles:

- `torana-ui`: production frontend container, published on host port `3000`.
- `torana`: Spring Boot container, published on host port `8080`.
- `postgres`: PostgreSQL database, published on host port `5432`.

Inside the Compose network, the UI should use:

```text
API_PROXY_TARGET=http://torana:8080
```

The browser-facing UI uses `/api`, while NGINX converts that relative path to a request to the Spring service.

## 14. Error Handling and Performance

API errors are represented by `ApiError`, with support for HTTP status codes and RFC 7807 `ProblemDetail` responses.

React Query provides loading and error state for server operations. The application normally displays:

- Skeleton states while loading.
- Inline or dialog errors for failed operations.
- Empty states for collections without data.

Performance and maintainability practices include:

- Vite code building and fingerprinted assets.
- React Query caching and mutation invalidation.
- Deduplicated React dependencies in Vite configuration.
- Long-lived browser caching for `/assets/`.
- Centralized endpoint and HTTP configuration.
- Separation of pages, hooks, services, and components.

## 15. Extension Guidelines

To add a new IAM feature:

1. Define request and response types in `src/types/`.
2. Register backend routes in `src/config/apiConfig.ts`.
3. Add mock and real implementations to a service in `src/services/`.
4. Add TanStack Query hooks in `src/hooks/`.
5. Create route-level UI in `src/pages/`.
6. Add reusable dialogs or drawers in `src/components/`.
7. Register the route in `src/App.tsx`.
8. Add the navigation entry in `src/config/navigation.ts`.

This structure keeps UI behavior separate from backend protocol details and allows mock-first development without changing feature components.

## 16. Current Codebase Architecture (Authoritative)

The current frontend is a React 19 + TypeScript + Vite application organized by product domain rather than by one flat component hierarchy.

```text
src/
├── auth/          Authentication context, pages, services, types, and components
├── connect/       Connect product shell, pages, hooks, services, mocks, and types
├── forge/         Forge product shell, project pages, hooks, services, and types
├── identity/      IAM console shell, dashboard, organizations, users, roles,
│                 providers, agents, JWKS, playground, and profile features
└── shared/        Shared API client/configuration, UI components, contexts,
                  pages, layouts, utilities, and domain-neutral types
```

### Routing and products

`src/App.tsx` defines public authentication routes and protected product routes:

- `/login`, `/signup`, `/auth/callback`
- `/` — product launcher
- `/forge/*` — Forge workspace
- `/connect/*` — Connect integration platform
- `/identity`, `/organizations`, `/users`, `/agents`, `/roles`, `/app-registrations`
- `/providers`, `/jwks-hub`, `/playground`, `/profile`, `/system-health`
- `/discovery`, `/events`, and `/token-inspector`

`RequireAuth` checks `AuthContext.operator`. Unauthenticated users are redirected to `/login` and the requested route is retained in navigation state.

### Feature layering

A normal feature follows this flow:

```text
Route page -> TanStack Query hook -> domain service -> apiRequest/mock store -> typed response
```

Example:

```text
DashboardPage -> useDashboardOverview -> dashboardService -> iamMockStore or apiRequest
```

Domain services live beside their feature in `identity/services`, `connect/services`, and `forge/services`. Shared HTTP behavior lives in `src/shared/services/apiClient.ts`.

### Authentication flow

Authentication is owned by:

- `src/auth/context/AuthContext.tsx`
- `src/auth/services/authService.ts`
- `src/auth/pages/LoginPage.tsx`
- `src/auth/pages/SignUpPage.tsx`
- `src/auth/pages/AuthCallbackPage.tsx`

The auth service supports mock login and real backend login. Real login uses Torana request metadata containing:

- `authenticationProvider`: `LOCAL`, `GOOGLE`, or `GITHUB`
- `actorType`: `HUMAN`
- `state`: generated OAuth state
- `orgID`: the configured organization identifier

For GitHub OAuth, `orgID` uses `VITE_GITHUB_ORG_ID`, defaulting to `github`. Local and other providers use `VITE_DEFAULT_ORG_ID`, defaulting to `torana-default`.

OAuth initiation accepts either `authorizationUrl` or `redirectUrl` in the backend response and assigns the browser to that URL. The callback route exchanges `code` and `state` through `authService.handleCallback()`. Access and refresh tokens are stored in `sessionStorage` when returned by the backend.

Mock mode creates an operator profile directly and does not call the OAuth backend.

### API configuration

`src/shared/config/apiConfig.ts` is the central API and endpoint registry.

Important settings:

- `VITE_USE_MOCKS=true|false`
- `VITE_API_BASE_URL`, defaulting to `http://localhost:8080`
- `VITE_OAUTH_BASE_URL`, derived from the API base when omitted
- `VITE_DEFAULT_ORG_ID`, default `torana-default`
- `VITE_GITHUB_ORG_ID`, default `github`
- `VITE_AUTH_SESSION_ENDPOINT_ENABLED`
- `VITE_API_CREDENTIALS`
- `VITE_API_TIMEOUT_MS`
- `VITE_CONSOLE_ENV`

The API client in `src/shared/services/apiClient.ts` constructs URLs, serializes JSON, applies credentials and authorization headers, enforces timeouts, and parses RFC 7807 problem responses.

The endpoint registry uses these current authentication routes:

```text
GET  /auth/v1/session
POST /auth/v1/login
POST /auth/v1/login/local
POST /auth/v1/callback
POST /auth/v1/validate
POST /auth/v1/refresh
POST /auth/v1/authorise
GET  /.well-known/jwks.json
POST /auth/v1/logout
```

The dashboard endpoint is:

```text
GET http://localhost:8080/api/v1/dashboard/overview
```

In mock mode, the dashboard service returns `iamMockStore.getDashboardSummary()` instead of making an HTTP request.

### Docker and production serving

`Dockerfile` builds static assets with Vite and serves them using NGINX. Vite variables are embedded during the Docker build, so changing a `VITE_*` value requires rebuilding the image.

NGINX proxies:

- `/api/*` → Spring Boot
- `/auth/v1/*` → Spring Boot
- `/oauth2/*` → Spring Boot
- `/karavan/*` → optional Apache Karavan

The Docker runtime receives `API_PROXY_TARGET`, defaulting in Compose to `http://torana:8080` for container-to-container traffic.

### Extension guidelines

To add a feature:

1. Add domain types under the feature's `types/` directory or `src/shared/types/`.
2. Register API paths in `src/shared/config/apiConfig.ts`.
3. Add mock and real implementations in the feature's `services/` directory.
4. Add React Query hooks in the feature's `hooks/` directory.
5. Create route-level pages in the feature's `pages/` directory.
6. Register the route in `src/App.tsx`.
7. Add navigation entries in the appropriate feature or shared navigation configuration.
