export type AuthProviderType = 'torana' | 'google' | 'github' | 'credentials';

/**
 * Mirrors backend DTO `org.codash.torana.core.dto.ToranaSessionMetadata`
 * returned by `GET /auth/v1/session`.
 */
export interface ToranaSessionMetadata {
  sessionId: string;
  subject: string;
  orgId: string;
  createdAt: string;
  expiresAt: string;
}

export interface ConsoleOperator {
  id: string;
  name: string;
  email: string;
  organization: string;
  provider: AuthProviderType;
  sessionId?: string;
  orgId?: string;
  sessionCreatedAt?: string;
  sessionExpiresAt?: string;
}

export interface EmailLoginPayload {
  email: string;
  password: string;
}

export interface SignUpPayload {
  name: string;
  email: string;
  organization: string;
  password: string;
}
