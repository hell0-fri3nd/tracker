# Product requirements

What the app must do, precisely enough to build and check. The project,
its roles and scope are in [00-project-overview.md](00-project-overview.md); the screens, their routes
and the look are in [04-design-system.md](04-design-system.md); the domains and how it is built are in
[02-architecture.md](02-architecture.md). Only what the project
owner has stated is here: nothing is invented.

## Functional requirements
<!-- open: one row per requirement — a stable id (FR-1, FR-2, never reused), the user role, what that role can do, and its acceptance criteria, including what the user sees when it is empty, rejected or fails. No screens or routes: those are in 04 §8 -->
| Id | User role | Requirement | Acceptance criteria |
|----|-----------|-------------|---------------------|
| FR-1 | User | Sign in with Google | A first-time user goes to the setup, others to Home. A failure shows a message and a retry |
| FR-2 | User | Set up wallets, the default income of each payday, budgets, then optional categories | One wallet and one income are required. The budgets have defaults. All is saved together at the end |
| FR-3 | User | Change the percent of a budget, or type a peso amount; add, rename or remove a budget | The system computes the pesos as the percent is typed. Left to assign, or the amount over, is always shown |
| FR-4 | User | Set the mandatory deductions (SSS, PhilHealth, Pag-IBIG, tax, others) and additions of each payday | They are made on every payday. Take-home is the income less its mandatory deductions |
| FR-5 | User | View paydays; add a bonus, 13th or 14th month, or other income | Money not yet allocated shows as "Unassigned". The default income is unchanged |
| FR-6 | User | Edit the income and deductions of one payday; allocate its money | The budgets of that payday are computed again. Other paydays already made do not change |
| FR-7 | User | View what is left in each budget, what is left to pay, the amount a day, and the latest logs | Empty: prompts the first log. A day with no log says "not logged", not ₱0 |
| FR-8 | User | **On hold:** skip a meal, or mark a day as leave, holiday or extra workday | Not built until the owner decides |
| FR-9 | User | Allocate what is left from the last cutoff, and cover what was overspent | What is left can go to Savings, once or every payday. What was overspent shows as an utang until it is covered |
| FR-10 | User | Log an expense: amount, budget or category, name, note, date, wallet | It appears in the latest logs and the totals. Usual items are one tap |
| FR-11 | User | Find, edit and delete logs | Totals follow. No match offers Clear filters |
| FR-12 | User | Add a category: name, icon, its budget, optional set amount, and if it is a bill | It can be picked when logging, and renamed. One in use cannot be deleted |
| FR-13 | User | View savings by wallet, add wallets with a logo or icon, transfer between wallets | Wallet balances and history update |
| FR-14 | User | Add an utang: total, its budget, optional set amount each payday; pay any amount | What is left drops. Paid ones move to history, and deleting a payment brings them back |
| FR-15 | User | Add a goal: target, its budget, optional set amount; add money; check if an amount is affordable | Shows how much is saved and how much is left |
| FR-16 | User | Compare spending by month, budget and category; compare two categories; view the forecast. **On hold:** prices by shop | The forecast shows how it was computed. Too little data says so |
| FR-17 | User | Reorder or hide the sections of Home | Home follows |
| FR-18 | User | Delete the account | After confirmation, the user's data is removed and they are signed out |

## Business rules
<!-- open: rules the app must show or enforce — limits, approvals, states and who moves them -->
**Income and paydays**

- **Paydays** are set during onboarding and can be edited, because a sahod can come on any day, such as every 10th and 20th. The 15th and the 30th or 31st are only the default. A month without that date uses its last day. A cutoff runs until the day before the next payday
- **Default income** is what matters most: every payday needs one. A bonus or other income is extra and does not change it
- **Every payday**, the default income and its mandatory deductions and additions are made from the setup, on the first visit on or after its date, in order when some were missed. Editing the income of a payday also changes the default for the next ones
- **Onboarding** makes the current payday and the next one. The balance typed for a wallet is what is in it now, so older rows do not change it. On a payday, it asks for the balance without that day's sahod

**Budgets and categories**

- **Budgets** are computed by the system from the take-home. The percents are defaults the user can change: Offering 10, Savings 20, Expenses 50, Wants 20. A typed peso amount stays the same. The largest budget takes the rounding. A change starts the next payday
- **Over 100%, or over the take-home:** allowed, with a warning until fixed
- **Categories** are optional and made by the user inside a budget. Each is for additions, such as a goal, or for deductions, such as an utang or Food. A set amount is a part of its budget, not on top of it. When the set amounts are more than the budget, it says so
- **Target and actual:** each addition or deduction of a category with a set amount keeps that amount as its target, beside what was really added or paid. In a cutoff, less than the target shows what is still missing, and more shows as extra. The extra lowers what is left of the utang or goal, and the set amount of the next payday stays the same
- **Removing a budget** is allowed only when it has no logs and no category. Otherwise it is set to 0%, and hidden once nothing is left in it

**End of a cutoff**

- **What is left** from the last cutoff is only shown. It is not added to the next budget. The user can allocate it to Savings, once or as a mandatory addition every payday
- **What was overspent** in a budget becomes an utang on the next payday, inside Savings unless the user picks another budget. It is paid like any utang: money from additions, such as Savings, is reallocated as its payment in deductions

**Computed amounts**

- **Wallet balance** = opening balance + incomes + additions − deductions, dated from its opening until today
- **Left in a budget** = its allocation − its deductions − its additions that came from another wallet
- **Amount a day** = what is left in the daily budgets (Expenses at the start), less the bills and utang inside them not yet paid, divided by the workdays left. Monday to Friday by default. With no workday left, it is what is left
- **Left to pay** = the set amounts of bills and utang not yet paid in this cutoff
- **Savings (ipon)** = the balance of the wallets marked as savings
- **Utang left** = its total − its payments. A payment is never more than what is left, and the total cannot go below what is paid. Borrowed cash is an addition, not income. What is bought on utang is added to its total and lowers the budget only when paid
- **A transfer** is a deduction and an addition saved together, counted once in the budget. Transfers and utang payments are not expenses

**K.A.L.L.E.N** is Release 2. It changes nothing until the user taps Save, and never guesses a total or a price.

## Non-functional requirements
<!-- open: users, devices (desktop, phone, tablet), browsers, languages, response-time targets, offline or slow-network needs — with numbers where known -->
- Phone first; also tablet and desktop, as in `docs/ui-ux/pages/`
- Screens in English. K.A.L.L.E.N speaks Taglish
- Main screens load within 2 seconds
- An internet connection is needed
- Number of users and supported browsers: not stated

## Data
<!-- open: one row per thing the screens show or change — what it is and its key fields with their limits, where it comes from, who may see it, who may change it, and whether it is personal or regulated -->
All of it is personal financial data, seen and changed only by its owner. Amounts are Philippine pesos.

Income, budgets and categories are always there. Expenses, savings, utang and goals are not separate
data: each is a budget, or a category inside one.

| Data | What it is | Source | Visible to | Changed by |
|------|------------|--------|------------|------------|
| Profile | Google name, email | Google | Owner | Google sign-in |
| Income | Amount, date, payday, wallet, mandatory deductions and additions | Typed, then repeated each payday | Owner | Owner |
| Budgets | Name, icon, percent or pesos; the pesos of each payday. Starts with Offering, Savings, Expenses and Wants | Default, typed, computed | Owner | Owner |
| Categories | Name, icon, budget, kind (regular, bill, utang or goal), set amount; the total of an utang or the target of a goal | Typed | Owner | Owner |
| Additions and deductions | Each log: actual amount, target amount, budget or category, name, note, date, wallet | Typed, or from the setup | Owner | Owner |
| Wallets | Name, kind, icon, opening balance, if it holds savings | Picked or typed | Owner | Owner |
| Preferences | Workdays, Home layout | Typed | Owner | Owner |

## Backend, sign-in and integrations
<!-- open: its own database (the default) or an API, with the API's base URL per environment; what the user sees when it is down; who signs in, how, and how long a session lasts; outside services that call it (webhooks, sign-in callbacks) and for what; live updates, file uploads, analytics — or "None" for each -->
- **Data:** the app's own PostgreSQL, on Neon, through Prisma. When it is down, the user sees a plain error with a retry
- **Sign-in:** Google only, through Neon Auth, which keeps the users and sessions. Open to any Google account. A session ends after 7 days without use
- **Calls into the app:** the sign-in callback
- **Live updates:** none. **Analytics tracking:** none
- **File uploads:** none in Release 1; payslips (photo or PDF) in Release 2
- **AI:** none in Release 1. In Release 2, a provider (not chosen) with a usage limit per person (not set)

## Constraints and decisions
<!-- open: where it is hosted and how many instances, and anything already fixed by the owner or their organisation -->
- Runs locally for now. Vercel is the intended host; the owner decides the details later
- A modular monolith: one app, modules that group domains, one `finances` database schema
- K.A.L.L.E.N is the `ai-assistant` module of this app and uses LangGraph and LangChain
- Release 1 is the tracker and insights; Release 2 is K.A.L.L.E.N
