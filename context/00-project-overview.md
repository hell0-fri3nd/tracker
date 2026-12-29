# Project overview

What this app is, who uses it, and what they do with it. It describes only what the project
owner has stated: nothing here is invented, and nothing outside it is built.

## Project
<!-- open: project name, and in one or two sentences what problem the app solves and for whom -->
**Tracker** is a personal money tracker for people with a regular sahod. They set up their wallets, sahod and budgets once, each payday is divided by percent, and the app shows what is safe to spend before the next payday.

## Users and roles
<!-- open: one row per role — who they are in real life, and what they may see or do that others may not -->
There is one role. There is no admin screen.

| Role | Who | May |
|------|-----|-----|
| User | Anyone with a Google account, typically a person with a job and regular paydays | See and change only their own data |

## Main flow
<!-- open: the most important flow, as numbered steps — who acts, on which screen, what they see next, and what happens when a step is rejected, cancelled or fails -->
1. The user signs in with Google. If it is cancelled or fails, they stay there with a message and can retry
2. A new user does the setup, saved only at the end:
   1. **Wallets:** pick from BPI, BDO, MariBank, Maya, GoTyme, GCash and Cash, or add their own, as many as they have, each with its balance now. At least one
   2. **Sahod of the 15th:** how much, into which wallet, and its mandatory deductions and additions. These become the default income
   3. **Sahod of the 30th or 31st:** the same questions, with its own answers. The days can be changed, such as to the 10th and 20th, and one sahod is enough
   4. **Budgets:** the take-home is divided by default into Offering 10%, Savings 20%, Expenses 50% and Wants 20%. Each percent can be changed, or replaced by a peso amount
   5. **Categories, optional:** parts inside a budget, such as Food in Expenses, each with an optional set amount. An utang or a goal is added here too, inside the budget the user picks
3. Home shows what is left in each budget, what is left to pay, and the amount a day until the next payday
4. The user logs a gasto, an expense, in a budget or one of its categories. Invalid input stays on the form with an error under the field
5. On every payday the sahod, its mandatory deductions and additions, and the budgets are made again from the setup
6. What is left from the last cutoff is shown, and the user can allocate it to Savings. What was overspent shows as an utang to cover

## In scope
<!-- open: what the first release delivers, as short bullets -->
Release 1, with no AI:

- Google sign-in, onboarding, settings, account deletion
- Wallets with bank logos, and transfers between them
- A sahod for each payday, with its wallet and default mandatory deductions, and bonuses
- Budgets by percent, with optional categories and set amounts
- Expense logs, bills, and an amount a day from the workdays
- Ipon, and optional utang and goals inside a budget, including whether an amount each payday is affordable
- Analytics and forecast from the user's own logs

## Out of scope
<!-- open: what this app will not do, so nobody builds it by accident -->
**Release 2, not to be built yet:** K.A.L.L.E.N (Knowledgeable Assistant for Logs, Limits, Expenses, and Needs): logging by chat, analysis, suggestions with Save / Edit / Not now, payslip scanning, and reading shop links the user pastes to compare prices.

**On hold, not to be built until the owner decides:** skipped meals and day changes, due dates and interest of utang, the date of a goal, the shop of a gasto and prices by shop, load-only allowances, a breakdown of unexpected gastos.

**Not planned:**

- Bank or e-wallet connections. Banks and e-wallets are listed only to show where the money is kept; balances are typed in
- Searching shops for live prices. K.A.L.L.E.N reads only the links the user pastes
- Email or text reminders. What is left to pay shows inside the app only
- Offline use
- An admin screen

## Where to read next

- [01-product-requirements.md](01-product-requirements.md) — functional and non-functional
  requirements, business rules, data, backend and sign-in, constraints
- [02-architecture.md](02-architecture.md) — stack, folders, domains, data flow, configuration
- [03-coding-rules.md](03-coding-rules.md) — how the TypeScript and TSX are written
- [04-design-system.md](04-design-system.md) — screens, look, tokens, type, states, accessibility, copy
- [05-schema.md](05-schema.md) — Prisma tables, zod schemas, field types, naming
- [06-security.md](06-security.md) — OWASP Top 10:2025, sessions, headers, secrets
