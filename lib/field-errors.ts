const readPath = (value: unknown, path: string): unknown => {
  if (path === '') return value;
  return path
    .split('.')
    .reduce<unknown>(
      (node, key) => (typeof node === 'object' && node !== null ? Reflect.get(node, key) : undefined),
      value,
    );
};

const isSameAt = (sent: unknown, current: unknown, path: string): boolean =>
  JSON.stringify(readPath(sent, path)) === JSON.stringify(readPath(current, path));

export const keepUneditedErrors = (
  errors: Record<string, string>,
  sent: unknown,
  current: unknown,
): Record<string, string> =>
  Object.fromEntries(Object.entries(errors).filter(([path]) => isSameAt(sent, current, path)));

export const pickFieldErrors = (
  errors: Record<string, string>,
  prefix: string,
): Record<string, string> =>
  Object.fromEntries(
    Object.entries(errors).flatMap(([path, message]) => {
      if (path === prefix) return [['', message]];
      return path.startsWith(`${prefix}.`) ? [[path.slice(prefix.length + 1), message]] : [];
    }),
  );
