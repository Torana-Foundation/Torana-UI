export type AuthProviderType = 'torana' | 'google' | 'github' | 'credentials';

export interface ConsoleOperator {
  id: string;
  name: string;
  email: string;
  organization: string;
  provider: AuthProviderType;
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
