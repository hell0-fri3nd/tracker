export class AppError extends Error {
  readonly fieldErrors?: Record<string, string>;

  constructor(message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = 'AppError';
    this.fieldErrors = fieldErrors;
  }
}

export class SignedOutError extends AppError {
  constructor() {
    super('You are signed out. Sign in again to continue.');
    this.name = 'SignedOutError';
  }
}
