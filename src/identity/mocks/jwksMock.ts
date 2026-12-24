import { API_CONFIG, API_ENDPOINTS } from '@/src/shared/config/apiConfig';
import type {
  JwksDocument,
  JwksHubOverview,
  KeyRotationHistoryEntry,
  RotateKeyPayload,
  RotateKeyResult,
  RotationScheduleConfig,
  SigningKeyRecord,
} from '@/src/identity/types/jwks';

const GLOBAL_ISSUER_ORIGIN = API_CONFIG.oauthBaseUrl || 'https://auth.torana.io';

// Illustrative RSA public modulus fragments (no private key material is ever created or stored).
const SAMPLE_MODULUS_FRAGMENTS = [
  'sXch9K8vP3mL2qR7tW5yZ1aB4cD6eF8gH0jK2lM4nP6qR8sT0uV2wX4yZ6aB8cD0eF2gH4jK6lM8nP0qR2sT4uV6wX8yZ0aB2cD4eF6gH8jK0lM2nP4qR6sT8uV0wX2yZ4aB6cD8eF0gH2jK4lM6nP8qR0sT2uV4wX6yZ8aB0cD2eF4gH6jK8lM0nP2qR4sT6uV8wX0yZ2aB4cD6eF8gH0jK2lM4nP6qR8sT0uV2wX4yZ6_demo',
  'vN4pQ8rT2wX6yZ0bC3dE5fG7hJ9kL1mN3pQ5rS7tU9vW1xY3zA5bC7dE9fG1hJ3kL5mN7pQ9rS1tU3vW5xY7zA9bC1dE3fG5hJ7kL9mN1pQ3rS5tU7vW9xY1zA3bC5dE7fG9hJ1kL3mN5pQ7rS9tU1vW3xY5zA7bC9dE1fG3hJ5kL7mN9pQ1rS3tU5vW7xY9zA1bC3dE5fG7hJ9kL1mN3pQ5rS7tU9vW1xY3zA5bC7dE9fG1_demo',
  'mK7nP9qR1sT3uV5wX7yZ9aB1cD3eF5gH7jK9lM1nP3qR5sT7uV9wX1yZ3aB5cD7eF9gH1jK3lM5nP7qR9sT1uV3wX5yZ7aB9cD1eF3gH5jK7lM9nP1qR3sT5uV7wX9yZ1aB3cD5eF7gH9jK1lM3nP5qR7sT9uV1wX3yZ5aB7cD9eF1gH3jK5lM7nP9qR1sT3uV5wX7yZ9aB1cD3eF5gH7jK9lM1nP3qR5sT7uV9wX1yZ3_demo',
  'qR2sT4uV6wX8yZ0aB2cD4eF6gH8jK0lM2nP4qR6sT8uV0wX2yZ4aB6cD8eF0gH2jK4lM6nP8qR0sT2uV4wX6yZ8aB0cD2eF4gH6jK8lM0nP2qR4sT6uV8wX0yZ2aB4cD6eF8gH0jK2lM4nP6qR8sT0uV2wX4yZ6aB8cD0eF2gH4jK6lM8nP0qR2sT4uV6wX8yZ0aB2cD4eF6gH8jK0lM2nP4qR6sT8uV0wX2yZ4aB6cD8eF0_demo',
  'zA9bC1dE3fG5hJ7kL9mN1pQ3rS5tU7vW9xY1zA3bC5dE7fG9hJ1kL3mN5pQ7rS9tU1vW3xY5zA7bC9dE1fG3hJ5kL7mN9pQ1rS3tU5vW7xY9zA1bC3dE5fG7hJ9kL1mN3pQ5rS7tU9vW1xY3zA5bC7dE9fG1hJ3kL5mN7pQ9rS1tU3vW5xY7zA9bC1dE3fG5hJ7kL9mN1pQ3rS5tU7vW9xY1zA3bC5dE7fG9hJ1kL3mN5_demo',
];

const INITIAL_SIGNING_KEYS: SigningKeyRecord[] = [
  {
    kid: 'torana-rsa-2026-12-004',
    keyType: 'RSA',
    algorithm: 'RS256',
    keyUsage: 'sig',
    keySize: 2048,
    status: 'ACTIVE',
    createdAt: '2026-11-28 08:00 UTC',
    activatedAt: '2026-12-01 00:00 UTC',
    retiredAt: null,
    revokedAt: null,
    publicKeyJwk: {
      kty: 'RSA',
      kid: 'torana-rsa-2026-12-004',
      use: 'sig',
      alg: 'RS256',
      n: SAMPLE_MODULUS_FRAGMENTS[0],
      e: 'AQAB',
    },
    metadata: {
      issuer: GLOBAL_ISSUER_ORIGIN,
      fingerprintSha256: 'sha256:8f41c2b9e0d3a7154c9b2e6f18d40a7c3e91b5f2',
      rotationPolicy: '90-day scheduled rotation',
      notes: 'Primary token-signing key published for OIDC/JWT access tokens.',
    },
  },
  {
    kid: 'torana-rsa-2027-03-005',
    keyType: 'RSA',
    algorithm: 'RS256',
    keyUsage: 'sig',
    keySize: 2048,
    status: 'PENDING',
    createdAt: '2026-12-15 14:20 UTC',
    activatedAt: null,
    retiredAt: null,
    revokedAt: null,
    publicKeyJwk: {
      kty: 'RSA',
      kid: 'torana-rsa-2027-03-005',
      use: 'sig',
      alg: 'RS256',
      n: SAMPLE_MODULUS_FRAGMENTS[1],
      e: 'AQAB',
    },
    metadata: {
      issuer: GLOBAL_ISSUER_ORIGIN,
      fingerprintSha256: 'sha256:3c94a8d1f7e2b6049a1c5d8e23f71b0a6c48d2e9',
      rotationPolicy: '90-day scheduled rotation',
      notes: 'Pre-staged public verification key cached ahead of next scheduled rotation.',
    },
  },
  {
    kid: 'torana-rsa-2026-09-003',
    keyType: 'RSA',
    algorithm: 'RS256',
    keyUsage: 'sig',
    keySize: 2048,
    status: 'RETIRED',
    createdAt: '2026-08-29 08:00 UTC',
    activatedAt: '2026-09-01 00:00 UTC',
    retiredAt: '2026-12-01 00:00 UTC',
    revokedAt: null,
    publicKeyJwk: {
      kty: 'RSA',
      kid: 'torana-rsa-2026-09-003',
      use: 'sig',
      alg: 'RS256',
      n: SAMPLE_MODULUS_FRAGMENTS[2],
      e: 'AQAB',
    },
    metadata: {
      issuer: GLOBAL_ISSUER_ORIGIN,
      fingerprintSha256: 'sha256:5e12b7c4a9f0d8362e4a7c1b90f35d8a2e64c7b1',
      rotationPolicy: '90-day scheduled rotation',
      notes: 'Retained in JWKS during token verification grace window; no longer signs new JWTs.',
    },
  },
  {
    kid: 'torana-rsa-2026-06-002',
    keyType: 'RSA',
    algorithm: 'RS256',
    keyUsage: 'sig',
    keySize: 2048,
    status: 'RETIRED',
    createdAt: '2026-05-29 08:00 UTC',
    activatedAt: '2026-06-01 00:00 UTC',
    retiredAt: '2026-09-01 00:00 UTC',
    revokedAt: null,
    publicKeyJwk: {
      kty: 'RSA',
      kid: 'torana-rsa-2026-06-002',
      use: 'sig',
      alg: 'RS256',
      n: SAMPLE_MODULUS_FRAGMENTS[3],
      e: 'AQAB',
    },
    metadata: {
      issuer: GLOBAL_ISSUER_ORIGIN,
      fingerprintSha256: 'sha256:9a67d3f1c8b2e4057d1a9f3c62e84b0d5f71a3c8',
      rotationPolicy: '90-day scheduled rotation',
      notes: 'Retired legacy signing key archived from active JWKS set.',
    },
  },
  {
    kid: 'torana-rsa-2026-03-001',
    keyType: 'RSA',
    algorithm: 'RS256',
    keyUsage: 'sig',
    keySize: 2048,
    status: 'REVOKED',
    createdAt: '2026-02-26 08:00 UTC',
    activatedAt: '2026-03-01 00:00 UTC',
    retiredAt: '2026-05-14 16:45 UTC',
    revokedAt: '2026-05-14 16:45 UTC',
    publicKeyJwk: {
      kty: 'RSA',
      kid: 'torana-rsa-2026-03-001',
      use: 'sig',
      alg: 'RS256',
      n: SAMPLE_MODULUS_FRAGMENTS[4],
      e: 'AQAB',
    },
    metadata: {
      issuer: GLOBAL_ISSUER_ORIGIN,
      fingerprintSha256: 'sha256:1b84e5a2c9d7f0316a4c8e2b59d17f0a3c62e9d4',
      rotationPolicy: 'Emergency revocation drill',
      notes: 'Revoked and excluded from /.well-known/jwks.json.',
    },
  },
];

const INITIAL_ROTATION_HISTORY: KeyRotationHistoryEntry[] = [
  {
    id: 'rot-evt-003',
    previousKid: 'torana-rsa-2026-09-003',
    newKid: 'torana-rsa-2026-12-004',
    rotatedAt: '2026-12-01 00:00 UTC',
    initiatedBy: 'scheduler@torana.io (90-day schedule)',
    status: 'SUCCESS',
    detail: 'Scheduled rotation promoted torana-rsa-2026-12-004 and retired previous key.',
  },
  {
    id: 'rot-evt-002',
    previousKid: 'torana-rsa-2026-06-002',
    newKid: 'torana-rsa-2026-09-003',
    rotatedAt: '2026-09-01 00:00 UTC',
    initiatedBy: 'a.sharma@torana.io',
    status: 'SUCCESS',
    detail: 'Manual rotation completed ahead of quarterly compliance window.',
  },
  {
    id: 'rot-evt-001',
    previousKid: 'torana-rsa-2026-03-001',
    newKid: 'torana-rsa-2026-06-002',
    rotatedAt: '2026-05-14 16:45 UTC',
    initiatedBy: 'a.sharma@torana.io',
    status: 'SUCCESS',
    detail: 'Emergency key rotation triggered; prior key marked REVOKED.',
  },
];

let signingKeysStore: SigningKeyRecord[] = INITIAL_SIGNING_KEYS.map((k) => ({
  ...k,
  publicKeyJwk: { ...k.publicKeyJwk },
  metadata: { ...k.metadata },
}));

let rotationHistoryStore: KeyRotationHistoryEntry[] = INITIAL_ROTATION_HISTORY.map((e) => ({
  ...e,
}));

let rotationScheduleStore: RotationScheduleConfig = {
  enabled: true,
  intervalDays: 90,
  nextScheduledRotationAt: '2027-03-01 00:00 UTC',
  graceWindowHours: 72,
};

let lastJwksRetrievedAt = '2026-12-19 00:15 UTC';
let nextKeySequence = 6;

function nowUtcLabel(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
}

function addDaysUtcLabel(days: number): string {
  const target = new Date(Date.now() + days * 86_400_000);
  return target.toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
}

function isPublishedInJwks(key: SigningKeyRecord): boolean {
  if (key.status === 'ACTIVE' || key.status === 'PENDING') return true;
  const mostRecentRetired = signingKeysStore.find((k) => k.status === 'RETIRED');
  return Boolean(mostRecentRetired && key.kid === mostRecentRetired.kid);
}

export const jwksMockStore = {
  listSigningKeys(): SigningKeyRecord[] {
    return signingKeysStore.map((key) => ({
      ...key,
      publicKeyJwk: { ...key.publicKeyJwk },
      metadata: { ...key.metadata },
    }));
  },

  getJwksDocument(): JwksDocument {
    lastJwksRetrievedAt = nowUtcLabel();
    const published = signingKeysStore.filter((key) => isPublishedInJwks(key));
    return {
      keys: published.map((key) => ({ ...key.publicKeyJwk })),
    };
  },

  getOverview(): JwksHubOverview {
    const activeKey = signingKeysStore.find((k) => k.status === 'ACTIVE') ?? null;
    const publishedCount = signingKeysStore.filter((k) => isPublishedInJwks(k)).length;
    const retiredOrInactiveCount = signingKeysStore.filter(
      (k) => k.status === 'RETIRED' || k.status === 'REVOKED' || k.status === 'PENDING'
    ).length;

    return {
      totalKeys: signingKeysStore.length,
      activeKeys: signingKeysStore.filter((k) => k.status === 'ACTIVE').length,
      publishedPublicKeys: publishedCount,
      retiredOrInactiveKeys: retiredOrInactiveCount,
      mostRecentRotationAt: rotationHistoryStore[0]?.rotatedAt ?? null,
      activeKey: activeKey
        ? {
            ...activeKey,
            publicKeyJwk: { ...activeKey.publicKeyJwk },
            metadata: { ...activeKey.metadata },
          }
        : null,
      rotationSchedule: { ...rotationScheduleStore },
      endpoint: {
        jwksUrl: `${GLOBAL_ISSUER_ORIGIN}${API_ENDPOINTS.jwks.document}`,
        oidcDiscoveryUrl: `${GLOBAL_ISSUER_ORIGIN}${API_ENDPOINTS.jwks.oidcDiscovery}`,
        status: 'HEALTHY',
        lastRetrievedAt: lastJwksRetrievedAt,
        publishedKeyCount: publishedCount,
        supportedAlgorithms: ['RS256'],
        cacheMaxAgeSeconds: 3600,
      },
    };
  },

  listRotationHistory(): KeyRotationHistoryEntry[] {
    return rotationHistoryStore.map((entry) => ({ ...entry }));
  },

  getOidcDiscoveryDocument(): Record<string, unknown> {
    return {
      issuer: GLOBAL_ISSUER_ORIGIN,
      authorization_endpoint: `${GLOBAL_ISSUER_ORIGIN}/oauth2/authorize`,
      token_endpoint: `${GLOBAL_ISSUER_ORIGIN}/oauth2/token`,
      userinfo_endpoint: `${GLOBAL_ISSUER_ORIGIN}/oauth2/userinfo`,
      jwks_uri: `${GLOBAL_ISSUER_ORIGIN}${API_ENDPOINTS.jwks.document}`,
      response_types_supported: ['code'],
      subject_types_supported: ['public'],
      id_token_signing_alg_values_supported: ['RS256'],
      scopes_supported: ['openid', 'profile', 'email', 'offline_access'],
      token_endpoint_auth_methods_supported: ['client_secret_basic', 'client_secret_post'],
      claims_supported: ['sub', 'iss', 'aud', 'exp', 'iat', 'email', 'name', 'org_id', 'roles'],
    };
  },

  rotateSigningKey(payload: RotateKeyPayload): RotateKeyResult {
    const rotatedAt = nowUtcLabel();
    const previousActive = signingKeysStore.find((k) => k.status === 'ACTIVE') ?? null;

    const seqLabel = String(nextKeySequence++).padStart(3, '0');
    const dateSlug = new Date().toISOString().slice(0, 7);
    const newKid = `torana-rsa-${dateSlug}-${seqLabel}`;
    const fragment =
      SAMPLE_MODULUS_FRAGMENTS[(nextKeySequence + 1) % SAMPLE_MODULUS_FRAGMENTS.length];
    const hashSeed = `${Date.now().toString(16)}${seqLabel}a9f4c2e1b8d0735a6c4e2f19b8d7a6c5`;

    const newKey: SigningKeyRecord = {
      kid: newKid,
      keyType: 'RSA',
      algorithm: 'RS256',
      keyUsage: 'sig',
      keySize: 2048,
      status: 'ACTIVE',
      createdAt: rotatedAt,
      activatedAt: rotatedAt,
      retiredAt: null,
      revokedAt: null,
      publicKeyJwk: {
        kty: 'RSA',
        kid: newKid,
        use: 'sig',
        alg: 'RS256',
        n: `${fragment.slice(0, 120)}_${seqLabel}_demo`,
        e: 'AQAB',
      },
      metadata: {
        issuer: GLOBAL_ISSUER_ORIGIN,
        fingerprintSha256: `sha256:${hashSeed.slice(0, 40)}`,
        rotationPolicy: '90-day scheduled rotation',
        notes: payload.reason?.trim()
          ? `Simulated rotation: ${payload.reason.trim()}`
          : 'Simulated active RSA-2048 signing key promoted via JWKS Hub.',
      },
    };

    let updatedPrevious: SigningKeyRecord | null = null;
    signingKeysStore = signingKeysStore.map((key) => {
      if (previousActive && key.kid === previousActive.kid) {
        updatedPrevious = {
          ...key,
          status: 'RETIRED',
          retiredAt: rotatedAt,
          metadata: {
            ...key.metadata,
            notes: 'Retired after key rotation; retained in JWKS for verification grace period.',
          },
        };
        return updatedPrevious;
      }
      return key;
    });

    signingKeysStore = [newKey, ...signingKeysStore];

    rotationScheduleStore = {
      ...rotationScheduleStore,
      nextScheduledRotationAt: addDaysUtcLabel(rotationScheduleStore.intervalDays),
    };

    const historyEntry: KeyRotationHistoryEntry = {
      id: `rot-evt-${Date.now().toString(36)}`,
      previousKid: previousActive?.kid ?? 'none',
      newKid: newKey.kid,
      rotatedAt,
      initiatedBy: payload.initiatedBy,
      status: 'SUCCESS',
      detail: payload.reason?.trim()
        ? `Simulated rotation (${payload.reason.trim()}).`
        : `Simulated rotation promoted ${newKey.kid} and retired ${previousActive?.kid ?? 'prior key'}.`,
    };

    rotationHistoryStore = [historyEntry, ...rotationHistoryStore];

    return {
      newKey: {
        ...newKey,
        publicKeyJwk: { ...newKey.publicKeyJwk },
        metadata: { ...newKey.metadata },
      },
      previousKey: updatedPrevious,
      rotatedAt,
      historyEntry,
    };
  },
};
