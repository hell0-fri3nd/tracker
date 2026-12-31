import 'server-only';

import { connection } from 'next/server';

import type { z } from 'zod';

const root: typeof globalThis & { trackerSampleRows?: Map<string, unknown> } = globalThis;

const rows = (root.trackerSampleRows ??= new Map<string, unknown>());

export type SampleStore<T> = {
  read: () => Promise<T>;
  write: (change: (data: T) => T) => Promise<void>;
  reset: () => void;
  isSaved: () => boolean;
};

export const createSampleStore = <T extends z.ZodType>(
  name: string,
  schema: T,
  sample: z.output<T>,
): SampleStore<z.output<T>> => {
  const read = async () => {
    await connection();
    return rows.has(name) ? schema.parse(rows.get(name)) : sample;
  };

  return {
    read,
    write: async (change) => {
      rows.set(name, change(await read()));
    },
    reset: () => {
      rows.delete(name);
    },
    isSaved: () => rows.has(name),
  };
};
