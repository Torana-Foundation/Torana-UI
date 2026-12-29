export type AuthProviderType = 'torana' | 'google' | 'github' | 'credentials';

export type ToranaAuthenticationProvider =
  | 'AZURE'
  | 'OKTA'
  | 'KEYCLOAK'
  | 'LOCAL'
  | 'TORANAAGENTAUTH'
  | 'GOOGLE'
  | 'GITHUB';

export type ToranaActorType = 'HUMAN' | 'AGENT' | 'SERVICE';

export type ToranaAuthorizationDecision = 'ALLOW' | 'DENY';

/**
 * Mirrors backend DTO `ToranaRequestMetaData`.
 * Used by `/auth/v1/login`, `/auth/v1/login/local`, `/auth/v1/validate`, and `/auth/v1/refresh`.
 */
export interface ToranaRequestMetaData {
  authenticationProvider: ToranaAuthenticationProvider;
  actorType?: ToranaActorType;
  requestedBy?: string;
  requestedFor?: string;
  state?: string;
  refreshToken?: string;
  accessToken?: string;
  orgID: string;
}

/**
 * Mirrors backend DTO `ToranaResponseMetaData`.
 * Returned by `/auth/v1/callback`, `/auth/v1/validate`, `/auth/v1/refresh`, and `/.well-known/jwks.json`.
 */
export interface ToranaResponseMetaData {
  accessToken?: string;
  accessTokenType?: string;
  expiresIn?: number;
  publicKeys?: Record<string, string>;
  refreshToken?: string;
  message?: string;
}

/**
 * Mirrors backend DTO `ToranaAuthorizationRequestMetadata` for `POST /auth/v1/authorise`.
 */
export interface ToranaAuthorizationRequestMetadata {
  orgID: string;
  operation: string;
  resource: string;
}

/**
 * Mirrors backend DTO `ToranaAuthorizationResponseMetadata` from `POST /auth/v1/authorise`.
 */
export interface ToranaAuthorizationResponseMetadata {
  message?: string;
  authorizationDecision?: ToranaAuthorizationDecision;
}

/**
 * Mirrors backend DTO `org.codash.torana.core.dto.ToranaSessionMetadata`
 * returned by `GET /auth/v1/session`.
 */
export interface ToranaSessionMetadata {
  sessionId: string;
  subject: string;
  name?: string;
  email?: string;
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
  orgID?: string;
}

export interface SignUpPayload {
  name: string;
  email: string;
  organization: string;
  password: string;
}
