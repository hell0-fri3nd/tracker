import 'dotenv/config';
import { defineConfig as ormConfig } from '@prisma/orm-postgres/config';
import { definePrismaConfig } from 'prisma/config';

const withVerifiedSsl = (value: string): string => {
  const url = new URL(value);
  url.searchParams.set('sslmode', 'verify-full');
  return url.toString();
};

export default definePrismaConfig({
  orm: ormConfig({
    contract: './app/**/*.prisma',
    db: {
      connection: withVerifiedSsl(
        process.env['DATABASE_URL_UNPOOLED'] ?? process.env['DATABASE_URL']!,
      ),
    },
  }),
});
