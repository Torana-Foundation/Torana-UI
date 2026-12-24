import { Compass, Hammer, PlugZap, ShieldCheck, Zap, type LucideIcon } from 'lucide-react';

export type ToranaWorkspaceId = 'forge' | 'identity' | 'connect' | 'discovery' | 'events';

export interface ToranaWorkspace {
  id: ToranaWorkspaceId;
  name: string;
  shortName: string;
  description: string;
  to: string;
  icon: LucideIcon;
}

export const TORANA_WORKSPACES: ToranaWorkspace[] = [
  {
    id: 'forge',
    name: 'Torana Forge',
    shortName: 'Forge',
    description: 'Build, package, and deploy identity extensions and policy workflows.',
    to: '/forge',
    icon: Hammer,
  },
  {
    id: 'identity',
    name: 'Torana Identity',
    shortName: 'Identity',
    description: 'Manage organizations, users, roles, SSO providers, tokens, and audit logs.',
    to: '/identity',
    icon: ShieldCheck,
  },
  {
    id: 'connect',
    name: 'Torana Connect',
    shortName: 'Connect',
    description: 'Create, configure, deploy, secure, and monitor Apache Camel integration applications.',
    to: '/connect',
    icon: PlugZap,
  },
  {
    id: 'discovery',
    name: 'Torana Discovery',
    shortName: 'Discovery',
    description: 'Inspect OIDC discovery metadata, JWKS keys, and service topology.',
    to: '/discovery',
    icon: Compass,
  },
  {
    id: 'events',
    name: 'Torana Events',
    shortName: 'Events',
    description: 'Stream real-time authentication webhooks and audit event pipelines.',
    to: '/events',
    icon: Zap,
  },
];
