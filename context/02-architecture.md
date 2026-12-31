# 02 — Architecture

How the app is built: stack, folders, and how data moves. How code is written is in
`03-coding-rules.md`, UI is in `04-design-system.md`, data shapes are in `05-schema.md`, and
security is in `06-security.md`.

## 1. Architecture Setup

The app is a **modular monolith**: one Next.js app, one deployment and one database, split inside into
modules with clear borders.

- A **module** is a category of domains, such as `finances`. Each module has its own `audit_events` table
- A **domain** is a part of a module, such as `budgets`. Others reach it only through its `interface.ts`
- A **sub-domain** is one feature inside a domain
- Every table has `created_at` and `created_by`, except `audit_events`, which has its own time and actor

How the project is set up from an empty folder, and how it is run and checked day to day.
These steps are for a person. An agent writes the files and **does not run** the commands —
see [AGENTS.md](../AGENTS.md).

<!-- open: numbered steps with the exact commands — Node version and package manager, creating the app, adding shadcn/ui and its components, environment file, PostgreSQL and Prisma, migrations, running in development and production, the checks before a change is done -->
1. Node 24.11 or newer with npm; `npm ci`. The Next.js app already exists (default)
2. `npx shadcn@latest init`, icon library `lucide` (default)
3. Create the database `tracker` on Neon, with Neon Auth and Google turned on
4. Copy `.env.example` to `.env`; set `DATABASE_URL` and the Neon Auth keys
5. `npm install --save-dev prisma`, then `npx prisma orm init --target postgres --authoring psl --schema-path prisma/contract.prisma` (default). Then set `contract: './app/**/*.prisma'` in `prisma.config.ts` and delete the starter contract
6. After a table change: `npx prisma contract emit`, `npx prisma migration plan --name <change>`, review, `npx prisma db migrate` (default)
7. `npm run dev`; production is `npm run build`, then `npm start` (default)
8. Before a change is done: `npm run lint` and `npx next typegen && npx tsc --noEmit` (default)

## 2. Project-Specific Decisions
<!-- open: decisions that differ from or add to the sections below — where it is hosted, an API instead of the app's own database, sign-in, live updates, file uploads, analytics, i18n -->
| Concern | Decision | Reason |
|---|---|---|
| Tables | Defined only in `docs/erd/database-design.dbml` and `05-schema.md`. The project rules in 05 §8 replace the defaults there | One place to change a table |
| Modules | `finances`, `settings` and `ai-assistant` (§4). K.A.L.L.E.N, with LangChain (createAgent), calls the same interfaces as the screens | The tracker works the same with or without the assistant |
| Hosting | Local now, Vercel later | The owner decides the hosting details later |
| Sign-in | Neon Auth, Google only. Our migrations never change `neon_auth`. Ending a session after 7 idle days is still to be verified | Neon Auth keeps the users and sessions |
| Totals | Balances, what is left and the amount a day are computed in services, never stored or left to AI | The system computes the amounts, so they always match the logs |
| Money moves | `transactions` holds every log, with a signed amount: negative out, positive in. A transfer between wallets, or a move between budgets, is two rows in one database transaction | A transfer or move is counted once |
| Plan and paydays | Always five budgets. `settings` › `preferences` holds their percent or pesos, `settings` › `payday` the defaults each payday is made from, and `finances` › `income` each payday and its taxes. A payday is made on a visit, not by a scheduled job, and only once when two visits come together | Every payday is made from the setup, and a change in the plan does not change past ones |
| Account deletion | Deletes the user's rows, then the Neon Auth user | The user can delete their account and all their data |
| AI | K.A.L.L.E.N only proposes. A write happens after the user taps Save, through the same `actions.ts` → `service.ts` path as a form. It reads images only; it never fetches a link | Nothing changes the user's money without them, and no exception to 06 A01 |

## 3. Stack

| Concern | Choice |
|---|---|
| Framework | Next.js, App Router, React Server Components: full stack, one deployable app |
| Language | TypeScript, `strict` on |
| UI | shadcn/ui on Tailwind CSS |
| Icons | `lucide-react`, the only icon library |
| Database | PostgreSQL, newest stable major, through Prisma ORM 8. An app whose backend is a separate API has neither: that is recorded under Project-Specific Decisions |
| Validation | zod — the only validator |
| Client state | zustand, for UI state only |
| Toasts | sonner |
| Charts | Recharts, through the shadcn/ui chart component: the stack had nothing for the charts on `/insights` |
| AI agent | LangChain (`langchain`, `createAgent`) for K.A.L.L.E.N, called only from the `chat` domain's `service.ts`: the stack had nothing for an agent that picks tools and proposes saves |
| AI model | DeepInfra, through its OpenAI-compatible API with `@langchain/openai`. The model must read images |
| Fonts | `next/font` |
| Lint | ESLint with the Next.js presets |

Another library may be added when the stack does not cover a need. Add it to the table
above with the reason, in the same change that introduces it.

## 4. Folder Structure

Modules, domains and sub-domains (§1) are folders in `app/`, beside the pages, with no `modules/` folder.
Only what domains share is outside `app/`: `components/`, `lib/` and `stores/`. A folder without a
`page.tsx` or `route.ts` has no URL, so a domain's code is never served.

```
/
├── AGENTS.md, CLAUDE.md, context/  # agent rules and these documents
├── .env.example                # every variable, no values
├── next.config.ts              # security headers
├── prisma.config.ts            # contract: './app/**/*.prisma', database connection
├── proxy.ts                    # guards protected pages, CSP nonce per request
├── app/                        # routes, and every domain with its code
│   ├── layout.tsx              # root: fonts, metadata, <Toaster />
│   ├── globals.css             # tokens: the source of truth for color and fonts
│   ├── page.tsx, not-found.tsx # public pages sit directly in app/
│   ├── (auth)/                 # no session needed; only the sign-in screens
│   │   └── sign-in/
│   ├── (protected)/            # signed-in users only
│   │   ├── onboarding/         # spans domains
│   │   └── (portal)/
│   │       ├── layout.tsx      # the signed-in shell
│   │       ├── home/           # spans domains
│   │       └── (<module>)/     # a category of domains: (finances). Not in the URL
│   │           ├── audit/      # the audit domain of the module: no page, so no URL
│   │           └── <domain>/   # one per domain (Domains, below)
│   │               ├── page.tsx, loading.tsx, error.tsx
│   │               ├── interface.ts    # the public methods and types; everything else is private
│   │               ├── models.prisma   # all its tables: in the namespace of its module
│   │               ├── schemas.ts, components/, lib/  # what two of its sub-domains share, and what joins them
│   │               └── <sub-domain>/   # one feature
│   │                   ├── page.tsx    # only when it has its own URL
│   │                   ├── actions.ts  # entry points: Server Actions, thin
│   │                   ├── service.ts  # business rules, permission, queries on its domain's tables
│   │                   ├── schemas.ts  # zod schemas and the types inferred from them
│   │                   ├── components/ # its unshared UI
│   │                   ├── lib/        # its unshared helpers and hooks, when it has any
│   │                   └── store.ts    # its zustand UI state, when it has any
│   └── contract.json, contract.d.ts  # emitted by Prisma
├── prisma/db.ts                # the one Prisma client, imported only by service.ts files
├── migrations/                 # planned by Prisma, reviewed, committed
├── components/ui/, components/custom/  # shadcn as generated; custom- parts two domains use
├── stores/                     # zustand: UI state that several domains share
├── lib/                        # shared by domains: env.ts, session.ts, routes.ts, errors.ts, utils.ts
└── public/
```

**Module rules**

| Module | Folder | Domains |
|---|---|---|
| `finances` | `(protected)/(portal)/(finances)/` | `wallets`, `income`, `offering`, `savings`, `expenses`, `wants`, `debts`, `insights`, `audit` |
| `settings` | `(protected)/(portal)/(settings)/` | `payday`, `preferences`, `account`, `audit` |
| `ai-assistant` | `(protected)/(portal)/(ai-assistant)/` | `chat`, `audit` |

- A module is a route group, its name in parentheses: `(finances)`. It only groups domains, holds no code of its own, and is not in the URL
- Two modules never have a domain with the same page URL
- `home/` and `onboarding/` are screens that span domains, not domains. Sign-in is only a screen in `(auth)/`
- A new module needs my approval

**Domains**
<!-- open: one row per domain — its folder in its module, app/(protected)/(portal)/(<module>)/, a real name in kebab-case such as procurement, and what it is responsible for. Its tables are in 05 §8 and the ERD -->

| Module | Domain | Responsible for |
|--------|--------|-----------------|
| `finances` | `wallets` | Banks, e-wallets and cash as labels, with their logos: where income lands and money is kept. Every log (`transactions`), transfers between wallets, and every balance, computed from the logs |
| `finances` | `income` | The real sahod of each payday, its taxes, new incomes (one-time, or recurring with their own date and split), and splitting them into the five budgets |
| `finances` | `offering` | Tithes and offering, and the categories inside it |
| `finances` | `savings` | Ipon, emergency fund, retirement, the categories inside it, and every goal, whichever of Offering, Savings, Expenses or Wants it is in |
| `finances` | `expenses` | Daily and regular expenses, bills, the categories inside it, and the amount a day |
| `finances` | `wants` | Wants, and the categories inside it |
| `finances` | `debts` | Debts is one of the five budgets. Utang the user adds, and what was overspent turned into utang. Each payment names the budget its money comes from |
| `finances` | `insights` | Spending comparison and the forecast of future gastos |
| `settings` | `payday` | The payday dates, any days of the month (15th and 30th or 31st by default, one a month is enough, each can be turned off and on), the default income of each, and its taxes: what each payday is made from. A change applies from the next payday |
| `settings` | `preferences` | How paydays are split, By percent or Manual, and the percent or pesos of the five budgets (one default, 10/20/50/20/0, no presets); Home layout; K.A.L.L.E.N scolding on or off. Kept in `finances.preferences` |
| `settings` | `account` | Account deletion |
| `ai-assistant` | `chat` | K.A.L.L.E.N: the conversation, reading images, and the Save / Edit / Not now proposals |
| every module | `audit` | The activity log of its module. No page, so no URL |

**Domain rules**

- A domain is a part of one module
- A domain imports another only from its `interface.ts`, by the full path: `@/app/(protected)/(portal)/(<module>)/<domain>/interface`. Never its other files
- A domain reads and writes only its own tables. No query or `include` crosses domains; ask the owner's interface
- A screen that spans domains (`home/`, `onboarding/`, a layout, or a page that needs several) may import a domain's `interface.ts`, and the `components/` and `lib/` of the domain and its sub-domains. A helper only that screen uses sits beside its `page.tsx`
- The root `lib/`, `components/` and `stores/` never import from `app/`

**Sub-domain rules**

- A sub-domain is one feature inside a domain, a folder in kebab-case: `(<module>)/<domain>/<sub-domain>/`
- A domain with one feature has no sub-domain folders: `actions.ts`, `service.ts`, `schemas.ts` and the rest sit directly in the domain's folder
- A sub-domain holds only the files it needs. No empty folders and no empty files
- Code starts in its sub-domain. When a second sub-domain needs it, it moves up to the domain's folder; when a second domain needs it, to the root `components/custom/`, `lib/` or `stores/`
- A sub-domain imports from a sibling only its `service.ts` and `schemas.ts`, never in a circle
- The domain's own `components/` may put its sub-domains' components together into one screen. A sub-domain never does this with a sibling
- `interface.ts` and `models.prisma` are the domain's, never a sub-domain's. Other domains never see sub-domains
- A `service.ts` with more than one responsibility means the sub-domain is split

**Routes**

- Route groups are `(auth)`, `(protected)`, `(portal)`, and one for each module: `(finances)`, `(settings)`, `(ai-assistant)`. Ask me before adding another
- A domain's pages are in `(portal)/(<module>)/<domain>/`. Only the domain is in the URL: `/wallets`, `/expenses`, `/preferences`, `/chat` (04 §8). A module has no page of its own. No two pages serve the same URL
- A sub-domain has a URL only when it has a `page.tsx`. A route folder that is not a feature holds only its page files
- `/onboarding` is in `(protected)`, outside `(portal)`, because it has no signed-in shell
- `proxy.ts` sends a visitor without a session to `/sign-in`, by the paths in `lib/routes.ts`;
  `(portal)/layout.tsx` sends an unfinished user to `/onboarding`. Both are navigation: services still check every call

## 5. Data Flow

```
Read    page.tsx ─▶ interface.ts ─▶ service.ts ─▶ Prisma ─▶ PostgreSQL
Write   form ─▶ actions.ts ───────▶ service.ts ─▶ Prisma ─▶ PostgreSQL
Domain  service.ts ─▶ another domain's interface.ts
AI      chat service.ts ─▶ interface.ts to read; a proposal ─▶ Save ─▶ actions.ts ─▶ service.ts
```

| Need | Where | Rule |
|---|---|---|
| Read for a screen | Server Component → `interface.ts` | Never `useEffect` + `fetch` for our own data |
| Write from a screen | `actions.ts` → `service.ts` | Then `revalidatePath` / `updateTag` |
| Search, filter, page | The URL → Server Component | Change the search params and the page reads again |
| Query the database, or call an outside API | `service.ts` only | `import 'server-only'` in every `service.ts` and `interface.ts` |
| Check who the user is | `service.ts` | Every read and write checks permission itself; a page or layout check is not enough |
| Return data | `service.ts` | Only the fields the caller needs. An outside response goes through zod first |
| Validate input | `actions.ts` | The form's zod schema, from `schemas.ts` |
| Fail | `service.ts` | Throws an error from `lib/errors.ts` |
| Report a failure | `actions.ts` | Returns `{ ok: true, data }` or `{ ok: false, error, fieldErrors? }`. Never throws for an expected failure |
| UI state | The sub-domain's `store.ts`, or `stores/` when domains share it | Never a copy of server data |

**No API of our own.** A `route.ts` is added only when an outside service must call a URL, such
as the sign-in callback. It lives at `app/api/<purpose>/route.ts`, verifies the caller, and
calls a domain's interface.

## 6. Configuration

- All configuration comes from environment variables, read once in `lib/env.ts` and parsed
  with zod. Nothing else reads `process.env`,
  except the generated `prisma.config.ts` and `prisma/db.ts`
- Only variables meant for the browser start with `NEXT_PUBLIC_`. A secret never does
- Local values live in `.env`, because the Prisma commands read it and do not read `.env.local`.
  `.env*` is gitignored except `.env.example`, which lists every variable with no values
