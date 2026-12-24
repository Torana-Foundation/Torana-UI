import type { CreateOrganizationPayload, Organization } from '@/src/identity/types/organization';

function yamlScalar(value: string | number | boolean): string {
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  const trimmed = value.trim();
  if (trimmed === '') return '""';
  if (/[:#{}[\],&*!|>'"%@`]/.test(trimmed) || /^\s|\s$/.test(value)) {
    return JSON.stringify(trimmed);
  }
  return trimmed;
}

export function formatOrganizationToYaml(
  org: Pick<
    Organization | CreateOrganizationPayload,
    | 'orgID'
    | 'name'
    | 'description'
    | 'tokenType'
    | 'authentication'
    | 'authorization'
    | 'roles'
    | 'principals'
  >
): string {
  const lines: string[] = [
    'orgs:',
    `  - orgID: ${yamlScalar(org.orgID ?? 'auto')}`,
    `    name: ${yamlScalar(org.name || 'Untitled Org')}`,
    '    tokenType:',
    `      type: ${yamlScalar(org.tokenType.type)}`,
    `      algorithm: ${yamlScalar(org.tokenType.algorithm)}`,
    `      expiry: ${yamlScalar(org.tokenType.expiry)}`,
    `    description: ${yamlScalar(org.description || '')}`,
    '    authentication:',
    `      type: ${yamlScalar(org.authentication.type)}`,
    `      enabled: ${yamlScalar(org.authentication.enabled)}`,
    '    authorization:',
    `      mode: ${yamlScalar(org.authorization.mode)}`,
    `      responseType: ${yamlScalar(org.authorization.responseType)}`,
    '      authZProviders:',
  ];

  if (org.authorization.authZProviders.length === 0) {
    lines.push('        []');
  } else {
    for (const provider of org.authorization.authZProviders) {
      lines.push(`        - type: ${yamlScalar(provider.type)}`);
    }
  }

  lines.push('    roles:');
  if (org.roles.length === 0) {
    lines.push('      []');
  } else {
    for (const role of org.roles) {
      lines.push(`      - name: ${yamlScalar(role.name)}`);
      lines.push('        permissions:');
      if (role.permissions.length === 0) {
        lines.push('          []');
      } else {
        for (const perm of role.permissions) {
          lines.push(`          - name: ${yamlScalar(perm.name)}`);
        }
      }
    }
  }

  lines.push('    principals:');
  if (org.principals.length === 0) {
    lines.push('      []');
  } else {
    for (const principal of org.principals) {
      lines.push(`      - subject: ${yamlScalar(principal.subject)}`);
      lines.push(`        username: ${yamlScalar(principal.username)}`);
      lines.push(`        email: ${yamlScalar(principal.email)}`);
      lines.push('        roles:');
      if (principal.roles.length === 0) {
        lines.push('          []');
      } else {
        for (const roleRef of principal.roles) {
          lines.push(`          - name: ${yamlScalar(roleRef.name)}`);
        }
      }
    }
  }

  return lines.join('\n');
}

export function formatExpiryDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '0 ms';
  if (ms < 1000) return `${ms.toLocaleString()} ms`;
  const seconds = ms / 1000;
  if (seconds < 60) return `${ms.toLocaleString()} ms (${seconds}s)`;
  const minutes = seconds / 60;
  if (minutes < 60) return `${ms.toLocaleString()} ms (${Number(minutes.toFixed(1))}m)`;
  const hours = minutes / 60;
  return `${ms.toLocaleString()} ms (${Number(hours.toFixed(1))}h)`;
}
