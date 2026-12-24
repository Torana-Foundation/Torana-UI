import {
  Activity,
  AppWindow,
  Blocks,
  Boxes,
  GitBranch,
  KeyRound,
  LayoutDashboard,
  Lock,
  Rocket,
  Server,
  Settings,
  SlidersHorizontal,
  Workflow,
  PlaySquare,
  type LucideIcon,
} from 'lucide-react';

export interface ConnectNavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  description: string;
}

export interface ConnectNavGroup {
  groupLabel: string;
  items: ConnectNavItem[];
}

export const CONNECT_NAVIGATION_GROUPS: ConnectNavGroup[] = [
  {
    groupLabel: 'Overview',
    items: [
      {
        label: 'Connect Dashboard',
        path: '/connect',
        icon: LayoutDashboard,
        description: 'Integration platform KPIs, application health, and recent activity',
      },
    ],
  },
  {
    groupLabel: 'Application Management',
    items: [
      {
        label: 'Applications',
        path: '/connect/applications',
        icon: AppWindow,
        description: 'Create, inspect, and manage Apache Camel integration applications',
      },
      {
        label: 'Integration Designer',
        path: '/connect/designer',
        icon: Workflow,
        description: 'Inspect Apache Camel routes, component flows, and DSL definitions',
      },
      {
        label: 'Apache Karavan',
        path: '/connect/karavan',
        icon: Blocks,
        description: 'Embedded standalone Apache Karavan visual integration designer',
      },
      {
        label: 'Components',
        path: '/connect/components',
        icon: Boxes,
        description: 'Catalog of available Apache Camel integration components',
      },
      {
        label: 'Repositories',
        path: '/connect/repositories',
        icon: GitBranch,
        description: 'Manage GitHub repositories connected to integration apps',
      },
    ],
  },
  {
    groupLabel: 'Operations',
    items: [
      {
        label: 'Environments',
        path: '/connect/environments',
        icon: Server,
        description: 'Manage Development, QA, UAT, and Production environments',
      },
      {
        label: 'Deployments',
        path: '/connect/deployments',
        icon: Rocket,
        description: 'Track deployment history, redeployments, and rollbacks',
      },
      {
        label: 'CI/CD Pipelines',
        path: '/connect/pipelines',
        icon: PlaySquare,
        description: 'GitHub Actions build, scan, and deployment pipeline executions',
      },
      {
        label: 'Observability',
        path: '/connect/observability',
        icon: Activity,
        description: 'Throughput, error rates, latency, tracing, and Datadog integration',
      },
    ],
  },
  {
    groupLabel: 'Security',
    items: [
      {
        label: 'Identity & Authentication',
        path: '/connect/security',
        icon: KeyRound,
        description: 'Torana Identity service principals, OAuth2 clients, and scopes',
      },
      {
        label: 'Secrets Management',
        path: '/connect/secrets',
        icon: Lock,
        description: 'OpenBao secret namespaces, path mappings, and rotation policies',
      },
    ],
  },
  {
    groupLabel: 'Administration',
    items: [
      {
        label: 'Runtime Configuration',
        path: '/connect/runtime-config',
        icon: SlidersHorizontal,
        description: 'Default Camel/Java runtime settings and resilience policies',
      },
      {
        label: 'Platform Settings',
        path: '/connect/settings',
        icon: Settings,
        description: 'GitHub defaults, registry, OpenBao, and Datadog integration settings',
      },
    ],
  },
];

export const ALL_CONNECT_NAV_ITEMS: ConnectNavItem[] = CONNECT_NAVIGATION_GROUPS.flatMap(
  (group) => group.items
);

export const CONNECT_ROUTE_TITLES: Record<string, string> = ALL_CONNECT_NAV_ITEMS.reduce(
  (acc, item) => {
    acc[item.path] = item.label;
    return acc;
  },
  {} as Record<string, string>
);
