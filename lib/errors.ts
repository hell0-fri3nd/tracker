export class AppError extends Error {
  readonly fieldErrors?: Record<string, string>;

  constructor(message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = 'AppError';
    this.fieldErrors = fieldErrors;
  }
}
