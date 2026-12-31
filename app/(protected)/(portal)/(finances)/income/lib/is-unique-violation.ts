import { z } from 'zod';

const UNIQUE_VIOLATION = '23505';

const sqlStateSchema = z.object({ sqlState: z.literal(UNIQUE_VIOLATION) });

const wrappedSchema = z.object({
  cause: z.unknown().optional(),
  details: z.unknown().optional(),
});

export const isUniqueViolation = (error: unknown, depth = 0): boolean => {
  if (sqlStateSchema.safeParse(error).success) return true;
  const wrapped = wrappedSchema.safeParse(error);
  if (!wrapped.success || depth >= 3) return false;
  return [wrapped.data.cause, wrapped.data.details].some((inner) =>
    isUniqueViolation(inner, depth + 1),
  );
};
