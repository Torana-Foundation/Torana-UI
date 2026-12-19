export type SigningKeyStatus = 'ACTIVE' | 'PENDING' | 'RETIRED' | 'REVOKED';

export interface PublicJwk {
  kty: 'RSA';
  kid: string;
  use: 'sig';
  alg: 'RS256';
  n: string;
  e: 'AQAB';
}

export interface SigningKeyRecord {
  kid: string;
  keyType: 'RSA';
  algorithm: 'RS256';
  keyUsage: 'sig';
  keySize: 2048 | 4096;
  status: SigningKeyStatus;
  createdAt: string;
  activatedAt: string | null;
  retiredAt: string | null;
  revokedAt: string | null;
  publicKeyJwk: PublicJwk;
  metadata: {
    issuer: string;
    fingerprintSha256: string;
    rotationPolicy: string;
    notes: string;
  };
}

export interface JwksDocument {
  keys: PublicJwk[];
}

export interface RotationScheduleConfig {
  enabled: boolean;
  intervalDays: number;
  nextScheduledRotationAt: string;
  graceWindowHours: number;
}

export interface KeyRotationHistoryEntry {
  id: string;
  previousKid: string;
  newKid: string;
  rotatedAt: string;
  initiatedBy: string;
  status: 'SUCCESS' | 'FAILURE';
  detail: string;
}

export interface JwksEndpointMetadata {
  jwksUrl: string;
  oidcDiscoveryUrl: string;
  status: 'HEALTHY' | 'DEGRADED' | 'DOWN';
  lastRetrievedAt: string;
  publishedKeyCount: number;
  supportedAlgorithms: string[];
  cacheMaxAgeSeconds: number;
}

export interface JwksHubOverview {
  totalKeys: number;
  activeKeys: number;
  publishedPublicKeys: number;
  retiredOrInactiveKeys: number;
  mostRecentRotationAt: string | null;
  activeKey: SigningKeyRecord | null;
  rotationSchedule: RotationScheduleConfig;
  endpoint: JwksEndpointMetadata;
}

export interface RotateKeyPayload {
  initiatedBy: string;
  reason?: string;
}

export interface RotateKeyResult {
  newKey: SigningKeyRecord;
  previousKey: SigningKeyRecord | null;
  rotatedAt: string;
  historyEntry: KeyRotationHistoryEntry;
}
