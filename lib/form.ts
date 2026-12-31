import { z } from 'zod';

export const getFieldErrors = (error: z.ZodError): Record<string, string> => {
  const fieldErrors: Record<string, string> = {};

  for (const issue of error.issues) {
    const path = issue.path.map(String).join('.');
    fieldErrors[path] ??= issue.message;
  }

  return fieldErrors;
};

export const blankToNull = <T extends z.ZodType>(schema: T): z.ZodPreprocess<z.ZodNullable<T>> =>
  z.preprocess((value) => {
    if (typeof value === 'string' && value.trim() === '') return null;
    return value ?? null;
  }, schema.nullable());

export const nameSchema = z
  .string('Enter a name')
  .trim()
  .min(1, 'Enter a name')
  .max(60, 'Use 60 characters or fewer');

export const noteSchema = blankToNull(
  z.string().trim().max(200, 'Use 200 characters or fewer'),
);

export const focusFirstInvalid = (container: HTMLElement): void => {
  requestAnimationFrame(() => {
    const field = container.querySelector('[aria-invalid="true"]');
    if (field instanceof HTMLElement) field.focus();
  });
};
