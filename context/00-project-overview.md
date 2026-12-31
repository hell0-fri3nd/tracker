# Project overview

What this app is, who uses it, and what they do with it. It describes only what the project
owner has stated: nothing here is invented, and nothing outside it is built.

## Project
<!-- open: project name, and in one or two sentences what problem the app solves and for whom -->
**Tracker** is a personal money tracker for people with a regular sahod. They set up their wallets, sahod and budgets once, each payday is divided into five budgets, by percent or by hand, and the app shows what is safe to spend before the next payday. Their assistant, K.A.L.L.E.N, logs and plans by chat and advises them on their money.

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
   2. **Sahod of the 15th:** how much, into which wallet, and its taxes (SSS, PhilHealth, Pag-IBIG, withholding tax, or their own). These become the default income
   3. **Sahod of the 30th or 31st:** the same questions, with its own answers. The 15th and the 30th or 31st are only defaults: the days are set to whenever the sahod really comes, such as the 10th and 20th, and one sahod a month is enough. They can be changed later in settings › payday, from the next payday on
   4. **Budgets:** the take-home is always divided into the same five budgets, by default Offering 10%, Savings 20%, Expenses 50%, Wants 20% and Debts 0%. Each percent can be changed. Or the user picks Manual, and types the pesos of each budget instead. Budgets cannot be added, renamed or removed
   5. **Categories, optional:** parts inside a budget, such as Food in Expenses, each with an optional set amount. A goal is added inside Savings or Wants, such as an emergency fund in Savings or a new phone in Wants, and an utang in Debts
3. Home shows what is left in each budget, what is left to pay, and the amount a day until the next payday
4. The user logs a gasto, an expense, in a budget or one of its categories, on a form or by telling K.A.L.L.E.N. K.A.L.L.E.N asks what it still needs, then shows what it will save with Save / Edit / Not now. Invalid input stays on the form with an error under the field
5. On every payday the sahod, its taxes, and the budgets are made again from the setup
6. What is left from the last cutoff is shown, and the user can allocate it to Savings. What was overspent shows as an utang in Debts to cover

## In scope
<!-- open: what the first release delivers, as short bullets -->
- Google sign-in, onboarding, settings, account deletion
- Wallets with bank logos, and transfers between them
- A sahod for each payday, with its wallet and default taxes, and new incomes, one-time or recurring with their own split
- Five fixed budgets (Offering, Savings, Expenses, Wants, Debts), split by percent or by hand, with optional categories and set amounts
- Expense logs, bills, and an amount a day from the days left in the cutoff
- Ipon in Savings, goals in Savings or Wants, and utang in Debts, including whether an amount each payday is affordable
- Analytics and forecast from the user's own logs
- K.A.L.L.E.N (Knowledgeable Assistant for Logs, Limits, Expenses, and Needs), speaking Taglish:
  - logs expenses from chat, asking what it still needs
  - allocates money into the budgets instead of the user doing it by hand
  - creates goals, savings, expenses and debts
  - analyzes the user's money, such as how to save for a motor and where to cut
  - advises like a personal financial adviser
  - scolds the user playfully when they overspend, skip logging or want what they cannot afford; never insulting, and it can be turned off
  - reads images only: payslips, receipts, product screenshots, and images of utang, bills or amounts to pay

## Out of scope
<!-- open: what this app will not do, so nobody builds it by accident -->
**On hold, not to be built until the owner decides:** due dates and interest of utang, the date of a goal, the shop of a gasto and prices by shop, load-only allowances, a breakdown of unexpected gastos.

**Not planned:**

- Bank or e-wallet connections. Banks and e-wallets are listed only to show where the money is kept; balances are computed from the logs
- Reading shop links, comparing prices between shops, or searching shops for live prices
- K.A.L.L.E.N reading PDFs or any file that is not an image
- Adding, renaming or removing budgets: there are always five
- Email or text reminders. What is left to pay shows inside the app only
- Offline use
- An admin screen

## Where to read next

- [01-product-requirements.md](01-product-requirements.md) — functional and non-functional
  requirements, business rules, data, backend, sign-in and AI, constraints
- [02-architecture.md](02-architecture.md) — stack, folders, modules and domains, data flow, configuration
- [03-coding-rules.md](03-coding-rules.md) — how the TypeScript and TSX are written
- [04-design-system.md](04-design-system.md) — screens, look, tokens, type, states, accessibility, copy
- [05-schema.md](05-schema.md) — Prisma tables, zod schemas, field types, naming
- [06-security.md](06-security.md) — OWASP Top 10:2025, sessions, headers, secrets
