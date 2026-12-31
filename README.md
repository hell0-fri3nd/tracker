# Tracker

A personal money tracker for people in the Philippines who get a regular sahod. You set up your
wallets, your sahod and five budgets once. Every payday the money is split into those budgets,
and the app shows what is safe to spend before the next payday. All amounts are in pesos.

There is also an assistant, K.A.L.L.E.N (Knowledgeable Assistant for Logs, Limits, Expenses, and
Needs). It logs expenses and plans with you by chat, in Taglish.

## What it does

- **Sign in with Google.** There is no other way to sign in, and there is no admin screen.
- **Setup, done once:** your wallets (BPI, BDO, MariBank, Maya, GoTyme, GCash, Cash or your
  own), your sahod for each payday with its taxes, and how the take-home is split.
- **Five fixed budgets:** Offering, Savings, Expenses, Wants and Debts. You set each one by
  percent or in pesos. You can't add, rename or remove budgets.
- **Categories inside a budget,** such as Food in Expenses. Each has an amount each payday and
  is either copied to every payday or used for this payday only. Goals go in Savings or Wants,
  and utang goes in Debts.
- **Home** shows what is left in each budget, what is left to pay, and how much you can spend
  a day until the next payday.
- **Expense logs and transfers** between wallets. Balances come from your logs; the app never
  connects to a bank.
- **Insights and a forecast,** built from your own logs.

[context/00-project-overview.md](context/00-project-overview.md) is the full picture of what is
in and out of scope.

## Stack

| Part | Choice |
|---|---|
| App | Next.js 16 (App Router, Server Components), TypeScript strict |
| UI | shadcn/ui on Tailwind CSS 4, `lucide-react` icons, Recharts, sonner |
| Database | Neon Postgres 18 through Prisma ORM 8 |
| Sign-in | Neon Auth (managed Better Auth), Google only |
| Validation | zod |
| Client state | zustand, for UI state only |
| Assistant | LangChain with a DeepInfra model (planned; the chat answers from a stub for now) |

## Getting started

You need Node.js, npm and the [Neon CLI](https://neon.com/docs/cli/install), and access to the
project's Neon project.

1. Install the packages:

   ```bash
   npm install
   ```

2. Link the Neon project. This writes the database and auth variables into `.env`:

   ```bash
   neon link
   ```

3. Add the one variable Neon does not give you, a cookie secret of at least 32 characters:

   ```bash
   NEON_AUTH_COOKIE_SECRET=<a long random string>
   ```

   [.env.example](.env.example) lists every variable the app reads. Keep values in `.env`,
   which git ignores; the Prisma CLI reads `.env`, not `.env.local`.

4. Apply the database migrations:

   ```bash
   npx prisma db migrate
   npx prisma migration status
   ```

5. Start the app and open the address it prints:

   ```bash
   npm run dev
   ```

### On Windows

Run Prisma commands from a terminal opened at `C:\Personal\tracker` with a capital `C`. If the
path starts with a lowercase `c:\`, Prisma fails with `CLI.CONFIG_UNREADABLE` because it
resolves the config file under the other drive letter.

## Scripts

| Command | Does |
|---|---|
| `npm run dev` | Starts the dev server |
| `npm run build` | Builds for production |
| `npm run start` | Serves the production build |
| `npm run lint` | Runs ESLint |
| `npm run contract:emit` | Rebuilds `app/contract.json` and `app/contract.d.ts` from the `.prisma` files |

## How the code is laid out

The app is one Next.js project, organised as a modular monolith. Modules group domains, and each
domain keeps its own screens, rules and database code.

```text
app/
  (auth)/sign-in/                 Google sign-in
  (protected)/onboarding/         the one-time setup
  (protected)/(portal)/
    home/                         the home screen
    (finances)/                   wallets, income, offering, savings, expenses, wants, debts, insights, audit
    (settings)/                   payday, preferences, account, audit
    (ai-assistant)/               chat (K.A.L.L.E.N), audit
  api/auth/[...path]/             Neon Auth routes
components/                       shared UI (shadcn/ui in ui/, our own in custom/)
lib/                              shared helpers: money, dates, session, env
migrations/app/                   database migrations
docs/erd/database-design.dbml     the database design
context/                          the project's rules and decisions
proxy.ts                          sends signed-out visitors to sign-in
```

Inside a domain, data flows one way: `actions.ts` → `service.ts` → database. Only `service.ts`
talks to the database, and every service reads the signed-in user and works on that user's rows
only. A domain uses another domain only through that domain's `interface.ts`.

## Rules for changing the code

The documents in [context/](context/) are the authority. Where the code and the context
disagree, the context wins. Read the one that matches your task first:

| Task | Read |
|---|---|
| What the app does | [00-project-overview.md](context/00-project-overview.md), [01-product-requirements.md](context/01-product-requirements.md) |
| Folders, modules, data flow | [02-architecture.md](context/02-architecture.md) |
| TypeScript and TSX | [03-coding-rules.md](context/03-coding-rules.md) |
| Screens, copy, colour | [04-design-system.md](context/04-design-system.md) |
| Tables, migrations, zod | [05-schema.md](context/05-schema.md) and [database-design.dbml](docs/erd/database-design.dbml) |
| Sign-in, secrets, user input | [06-security.md](context/06-security.md) |

To change a table, edit the `.prisma` contract and the `.dbml` design together, then plan a
migration with `npx prisma migration plan` and review it before applying.

AI coding agents follow [AGENTS.md](AGENTS.md) as well.
