import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import {
  Activity,
  Compass,
  FileSearch,
  Hammer,
  PlugZap,
  ScrollText,
  Zap,
} from 'lucide-react';
import { AuthProvider, useAuth } from '@/src/context/AuthContext';
import { ThemeProvider } from '@/src/context/ThemeContext';
import { AppShell } from '@/src/layout/AppShell';
import { DashboardPage } from '@/src/pages/DashboardPage';
import { HomePage } from '@/src/pages/HomePage';
import { LoginPage } from '@/src/pages/LoginPage';
import { OrganizationsPage } from '@/src/pages/OrganizationsPage';
import { PlaygroundPage } from '@/src/pages/PlaygroundPage';
import { ProductWorkspacePage } from '@/src/pages/ProductWorkspacePage';
import { ProvidersPage } from '@/src/pages/ProvidersPage';
import { RolesPage } from '@/src/pages/RolesPage';
import { SignUpPage } from '@/src/pages/SignUpPage';
import { UsersPage } from '@/src/pages/UsersPage';
import { ModulePlaceholder } from '@/src/components/common/ModulePlaceholder';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function RequireAuth() {
  const { operator, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-[#091428]">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-300">Checking session...</span>
      </div>
    );
  }

  if (!operator) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <Outlet />;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />

            <Route element={<RequireAuth />}>
              {/* Post-login product launcher showing only the Torana tiles */}
              <Route path="/" element={<HomePage />} />

              {/* Product workspaces */}
              <Route
                path="/forge"
                element={
                  <ProductWorkspacePage
                    title="Torana Forge"
                    description="Build, package, and deploy identity extensions and policy workflows."
                    endpointHint="/api/v1/forge/extensions"
                    icon={Hammer}
                    capabilities={[
                      'Custom authentication hook and script bundles',
                      'Policy template versioning and release promotion',
                      'Extension sandbox validation against Spring Boot runtime',
                      'Deployment history and rollback controls',
                    ]}
                  />
                }
              />
              <Route
                path="/connect"
                element={
                  <ProductWorkspacePage
                    title="Torana Connect"
                    description="Integrate upstream OIDC, SAML 2.0, SCIM, and enterprise directories."
                    endpointHint="/api/v1/connect/connectors"
                    icon={PlugZap}
                    capabilities={[
                      'Enterprise OIDC & SAML 2.0 federation bridges',
                      'SCIM 2.0 inbound/outbound directory sync',
                      'Inbound attribute transformation rules',
                      'Connector health probes and certificate rotation',
                    ]}
                  />
                }
              />
              <Route
                path="/discovery"
                element={
                  <ProductWorkspacePage
                    title="Torana Discovery"
                    description="Inspect OIDC discovery metadata, JWKS keys, and service topology."
                    endpointHint="/.well-known/openid-configuration"
                    icon={Compass}
                    capabilities={[
                      'OpenID Provider configuration document explorer',
                      'Published JWKS public key set inspection',
                      'Registered client and issuer metadata registry',
                      'Endpoint capability and algorithm verification',
                    ]}
                  />
                }
              />
              <Route
                path="/events"
                element={
                  <ProductWorkspacePage
                    title="Torana Events"
                    description="Stream real-time authentication webhooks and audit event pipelines."
                    endpointHint="/api/v1/events/streams"
                    icon={Zap}
                    capabilities={[
                      'Webhook endpoint subscriptions and signing secrets',
                      'Event schema filtering (auth, lifecycle, policy)',
                      'Delivery retry queues and dead-letter inspection',
                      'SIEM and Kafka sink forwarding configuration',
                    ]}
                  />
                }
              />

              {/* Torana Identity console shell */}
              <Route element={<AppShell />}>
                <Route path="/identity" element={<DashboardPage />} />

                <Route path="/organizations" element={<OrganizationsPage />} />
                <Route path="/users" element={<UsersPage />} />
                <Route path="/roles" element={<RolesPage />} />
                <Route path="/providers" element={<ProvidersPage />} />
                <Route
                  path="/token-inspector"
                  element={
                    <ModulePlaceholder
                      title="Token Inspector"
                      description="Inspect JWT claims, JWK key IDs, and introspection metadata via backend API."
                      endpointHint="/api/v1/tokens/introspect"
                      icon={FileSearch}
                      capabilities={[
                        'Server-side RFC 7662 token introspection requests',
                        'Structured JOSE header and claims view',
                        'Issuer, audience, expiry, and scope checks',
                        'Signing key rotation (kid) reference lookup',
                      ]}
                    />
                  }
                />
                <Route path="/playground" element={<PlaygroundPage />} />
                <Route
                  path="/audit-logs"
                  element={
                    <ModulePlaceholder
                      title="Audit Logs"
                      description="Query immutable authentication, authorization, and administration events."
                      endpointHint="/api/v1/audit-logs"
                      icon={ScrollText}
                      capabilities={[
                        'Time-range, actor, tenant, and outcome filtering',
                        'Structured JSON event detail drawer',
                        'Correlation ID tracing across services',
                        'Exportable CSV / NDJSON audit snapshots',
                      ]}
                    />
                  }
                />
                <Route
                  path="/system-health"
                  element={
                    <ModulePlaceholder
                      title="System Health"
                      description="Monitor Spring Boot actuator readiness, key rotation status, and downstream latency."
                      endpointHint="/actuator/health"
                      icon={Activity}
                      capabilities={[
                        'Actuator readiness and liveness probe matrix',
                        'Database, Redis session store, and HSM checks',
                        'Active signing key expiry countdowns',
                        'Token issuance p50 / p95 / p99 latency summary',
                      ]}
                    />
                  }
                />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
