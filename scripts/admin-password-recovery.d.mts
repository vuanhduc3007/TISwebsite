export class RecoveryRefusal extends Error {
  readonly code: string;
  constructor(code: string);
}

export function recoveryFailureMessage(error: unknown): string;

export function validateRecoveryEnvironment(env: Record<string, string | undefined>): {
  email: string;
  password: string;
  targetDatabase: string;
};

export function recoverOwnerPassword(options: {
  env: Record<string, string | undefined>;
  openConnection: () => Promise<unknown>;
  hashPassword: (password: string) => Promise<string>;
}): Promise<void>;
