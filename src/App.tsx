import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import {
  Activity,
  Compass,
  FileSearch,
  Zap,
} from 'lucide-react';
import { AuthProvider, useAuth } from '@/src/auth/context/AuthContext';
import { ThemeProvider } from '@/src/shared/context/ThemeContext';
import { AppShell } from '@/src/identity/layout/AppShell';
import { ConnectShell } from '@/src/connect/layout/ConnectShell';
import { ForgeShell } from '@/src/forge/layout/ForgeShell';
import { AgentsPage } from '@/src/identity/pages/AgentsPage';
import { AppRegistrationsPage } from '@/src/identity/pages/AppRegistrationsPage';
import { DashboardPage } from '@/src/identity/pages/DashboardPage';
import { HomePage } from '@/src/shared/pages/HomePage';
import { JwksHubPage } from '@/src/identity/pages/JwksHubPage';
import { AuthCallbackPage } from '@/src/auth/pages/AuthCallbackPage';
import { LoginPage } from '@/src/auth/pages/LoginPage';
import { OAuthCallbackPage } from '@/src/auth/pages/OAuthCallbackPage';
import { OrganizationsPage } from '@/src/identity/pages/OrganizationsPage';
import { PlaygroundPage } from '@/src/identity/pages/PlaygroundPage';
import { ProductWorkspacePage } from '@/src/shared/pages/ProductWorkspacePage';
import { ProvidersPage } from '@/src/identity/pages/ProvidersPage';
import { RolesPage } from '@/src/identity/pages/RolesPage';
import { SignUpPage } from '@/src/auth/pages/SignUpPage';
import { UserProfilePage } from '@/src/identity/pages/UserProfilePage';
import { UsersPage } from '@/src/identity/pages/UsersPage';
import { ConnectAppWorkspacePage } from '@/src/connect/pages/ConnectAppWorkspacePage';
import { ConnectApplicationsPage } from '@/src/connect/pages/ConnectApplicationsPage';
import { ConnectComponentsPage } from '@/src/connect/pages/ConnectComponentsPage';
import { ConnectCreateAppPage } from '@/src/connect/pages/ConnectCreateAppPage';
import { ConnectDashboardPage } from '@/src/connect/pages/ConnectDashboardPage';
import { ConnectDeploymentsPage } from '@/src/connect/pages/ConnectDeploymentsPage';
import { ConnectDesignerPage } from '@/src/connect/pages/ConnectDesignerPage';
import { ConnectEnvironmentsPage } from '@/src/connect/pages/ConnectEnvironmentsPage';
import { ConnectKaravanPage } from '@/src/connect/pages/ConnectKaravanPage';
import { ConnectObservabilityPage } from '@/src/connect/pages/ConnectObservabilityPage';
import { ConnectPipelinesPage } from '@/src/connect/pages/ConnectPipelinesPage';
import { ConnectPlatformSettingsPage } from '@/src/connect/pages/ConnectPlatformSettingsPage';
import { ConnectRepositoriesPage } from '@/src/connect/pages/ConnectRepositoriesPage';
import { ConnectRuntimeConfigPage } from '@/src/connect/pages/ConnectRuntimeConfigPage';
import { ConnectSecretsPage } from '@/src/connect/pages/ConnectSecretsPage';
import { ConnectSecurityPage } from '@/src/connect/pages/ConnectSecurityPage';
import { ForgeProjectsPage } from '@/src/forge/pages/ForgeProjectsPage';
import { ModulePlaceholder } from '@/src/shared/components/common/ModulePlaceholder';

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
      <div className="torana-canvas flex min-h-screen items-center justify-center">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Checking session...</span>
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
            <Route path="/auth/callback" element={<AuthCallbackPage />} />

            <Route element={<RequireAuth />}>
              {/* Post-login product launcher showing only the Torana tiles */}
              <Route path="/" element={<HomePage />} />

              {/* Torana Forge workspace shell */}
              <Route element={<ForgeShell />}>
                <Route path="/forge" element={<ForgeProjectsPage />} />
                <Route path="/forge/projects/new" element={<ForgeProjectsPage />} />
              </Route>
              {/* Torana Connect integration platform shell */}
              <Route element={<ConnectShell />}>
                <Route path="/connect" element={<ConnectDashboardPage />} />
                <Route path="/connect/applications" element={<ConnectApplicationsPage />} />
                <Route path="/connect/applications/new" element={<ConnectCreateAppPage />} />
                <Route path="/connect/applications/:appId" element={<ConnectAppWorkspacePage />} />
                <Route path="/connect/designer" element={<ConnectDesignerPage />} />
                <Route path="/connect/karavan" element={<ConnectKaravanPage />} />
                <Route path="/connect/components" element={<ConnectComponentsPage />} />
                <Route path="/connect/repositories" element={<ConnectRepositoriesPage />} />
                <Route path="/connect/environments" element={<ConnectEnvironmentsPage />} />
                <Route path="/connect/deployments" element={<ConnectDeploymentsPage />} />
                <Route path="/connect/pipelines" element={<ConnectPipelinesPage />} />
                <Route path="/connect/observability" element={<ConnectObservabilityPage />} />
                <Route path="/connect/security" element={<ConnectSecurityPage />} />
                <Route path="/connect/secrets" element={<ConnectSecretsPage />} />
                <Route path="/connect/runtime-config" element={<ConnectRuntimeConfigPage />} />
                <Route path="/connect/settings" element={<ConnectPlatformSettingsPage />} />
              </Route>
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
                <Route path="/agents" element={<AgentsPage />} />
                <Route path="/roles" element={<RolesPage />} />
                <Route path="/app-registrations" element={<AppRegistrationsPage />} />
                <Route path="/providers" element={<ProvidersPage />} />
                <Route path="/jwks-hub" element={<JwksHubPage />} />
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
                <Route path="/profile" element={<UserProfilePage />} />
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
