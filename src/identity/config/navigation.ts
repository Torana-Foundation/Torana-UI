import {
  Activity,
  AppWindow,
  Bot,
  Building2,
  FileSearch,
  FlaskConical,
  KeyRound,
  KeySquare,
  LayoutDashboard,
  ShieldCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  description: string;
}

export interface NavGroup {
  groupLabel: string;
  items: NavItem[];
}

export const NAVIGATION_GROUPS: NavGroup[] = [
  {
    groupLabel: 'Overview',
    items: [
      {
        label: 'Dashboard',
        path: '/identity',
        icon: LayoutDashboard,
        description: 'Organizations, users, configured identity providers, and recent authentication activity',
      },
    ],
  },
  {
    groupLabel: 'Directory & Access',
    items: [
      {
        label: 'Organizations',
        path: '/organizations',
        icon: Building2,
        description: 'Multi-tenant directories, domains, and SCIM',
      },
      {
        label: 'Users',
        path: '/users',
        icon: Users,
        description: 'Identity profiles, MFA status, and account lifecycle',
      },
      {
        label: 'Agents',
        path: '/agents',
        icon: Bot,
        description: 'Non-human service, workflow, and automation agent identities',
      },
      {
        label: 'Roles & Permissions',
        path: '/roles',
        icon: ShieldCheck,
        description: 'RBAC role definitions, scopes, and policy bindings',
      },
    ],
  },
  {
    groupLabel: 'Federation & Tokens',
    items: [
      {
        label: 'App Registration',
        path: '/app-registrations',
        icon: AppWindow,
        description: 'Register OAuth applications and manage client scopes',
      },
      {
        label: 'Identity Providers',
        path: '/providers',
        icon: KeyRound,
        description: 'Configure GitHub OAuth per organization and test provider connectivity',
      },
      {
        label: 'JWKS Hub',
        path: '/jwks-hub',
        icon: KeySquare,
        description: 'Signing keys, simulated key rotation, and /.well-known/jwks.json verification metadata',
      },
      {
        label: 'Token Inspector',
        path: '/token-inspector',
        icon: FileSearch,
        description: 'JWT claim inspection and JWK introspection',
      },
      {
        label: 'Authentication Playground',
        path: '/playground',
        icon: FlaskConical,
        description: 'Simulate OAuth2 and OIDC authorization flows',
      },
    ],
  },
  {
    groupLabel: 'Operations',
    items: [
      {
        label: 'System Health',
        path: '/system-health',
        icon: Activity,
        description: 'Spring Boot actuator health and latency probes',
      },
    ],
  },
];

export const ALL_NAV_ITEMS: NavItem[] = NAVIGATION_GROUPS.flatMap((group) => group.items);

export const ROUTE_TITLES: Record<string, string> = ALL_NAV_ITEMS.reduce(
  (acc, item) => {
    acc[item.path] = item.label;
    return acc;
  },
  {} as Record<string, string>
);
