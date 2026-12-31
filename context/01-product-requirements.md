# Product requirements

What the app must do, precisely enough to build and check. The project,
its roles and scope are in [00-project-overview.md](00-project-overview.md); the screens, their routes
and the look are in [04-design-system.md](04-design-system.md); the modules, domains and how it is built are in
[02-architecture.md](02-architecture.md). Only what the project
owner has stated is here: nothing is invented.

## Functional requirements
<!-- open: one row per requirement — a stable id (FR-1, FR-2, never reused), the user role, what that role can do, and its acceptance criteria, including what the user sees when it is empty, rejected or fails. No screens or routes: those are in 04 §8 -->
**Status** as of 2027-01-01, checked against the code: ✅ done, 🟡 partly done (what is missing is named), ⬜ not yet.

| Id | User role | Requirement | Acceptance criteria | Status |
|----|-----------|-------------|---------------------|--------|
| FR-1 | User | Sign in with Google | A first-time user goes to the setup, others to Home. A failure shows a message and a retry | ✅ Done |
| FR-2 | User | Set up wallets, the default income of each payday, the wallet that keeps each of the five budgets, the split of the five budgets, then optional categories | One wallet and one income are required. Each budget's wallet defaults to the salary wallet. The budgets have defaults. All is saved together at the end, and each budget's share of the payday already received is transferred from the salary wallet to that budget's wallet | 🟡 Partly: no optional categories step |
| FR-3 | User | Pick how paydays are split, By percent or Manual, during onboarding or in settings › preferences; change the percent of each of the five budgets (Offering, Savings, Expenses, Wants, Debts), or in Manual type the pesos of each | By percent: the system computes the pesos as the percent is typed. Manual: each payday's money shows as "Unassigned" until the user splits it. Left to assign, or the amount over, is always shown. Budgets cannot be added, renamed or removed | 🟡 Partly: Manual fills each payday with the typed pesos at once, not "Unassigned" |
| FR-4 | User | In settings › payday, set the payday dates, the default income of each, and its taxes, which are mandatory (SSS, PhilHealth, Pag-IBIG, withholding tax, or the user's own) | The dates are any days of the month, such as the 10th and 20th; one payday a month is enough. They are made on every payday. Take-home is the income less its taxes. A change, such as a raise, applies from the next payday; paydays already made do not change. A payday can be turned off and on again | ✅ Done. Taxes can be left empty; at most 2 paydays a month |
| FR-5 | User | View paydays; add a new income, such as a bonus, 13th or 14th month, raket or side job, as one-time or recurring | One-time: its money shows as "Unassigned" until the user allocates it. Recurring: the user sets its date and its split once, and it is made and split on its own each time, like a payday. The default income is unchanged | 🟡 Partly: one-time is split by the preferences at once, not "Unassigned"; recurring follows the preferences, not its own split; a recurring income cannot be turned off |
| FR-6 | User | Edit the income and taxes of one payday; allocate its money | The budgets of that payday are computed again. Other paydays already made do not change | 🟡 Partly: an already split payday cannot be allocated again |
| FR-7 | User | View what is left in each budget, what is left to pay, the amount a day, and the latest logs | Empty: prompts the first log. A day with no log says "not logged", not ₱0 | ✅ Done. Amount a day may not take out an utang paid from Expenses |
| FR-9 | User | Allocate what is left from the last cutoff, and cover what was overspent | What is left can go to Savings with a move. What was overspent shows as an utang until it is covered | 🟡 Partly: Move to Savings is a wallet transfer, not a move into Savings, and needs 2 wallets; overspent never becomes an utang |
| FR-10 | User | Log an expense: amount, budget or category, name, note, wallet. Its date is when it is logged | It appears in the latest logs and the totals. Usual items are one tap | 🟡 Partly: the Date field is shown but ignored; a usual item fills the form, then needs Save |
| FR-11 | User | Find, edit and delete logs | Totals follow. No match offers Clear filters | ✅ Done |
| FR-12 | User | Add a category: name, note, which of Offering, Savings, Expenses or Wants it is in, optional set amount, and in Expenses if it is a bill. Its icon is the budget's, set by the system | It can be picked when logging, and renamed. One in use cannot be deleted | 🟡 Partly: no note; set amount is required; icon is by type, not budget; quick add shows an icon picker that is not saved |
| FR-13 | User | View savings by wallet, add wallets with a logo or icon, transfer between wallets | Wallet balances, computed from the logs, and history update | ✅ Done |
| FR-14 | User | Add an utang in Debts: total, optional set amount each payday; pay any amount, from the budget the user picks for that payment | What is left drops. Paid ones move to history, and deleting a payment brings them back | ✅ Done |
| FR-15 | User | Add a goal in the budget the user picks, such as an emergency fund in Savings or a new phone in Wants: target, optional set amount; add money; check if an amount is affordable | Shows how much is saved and how much is left | ✅ Done. Amount left is not shown as its own number |
| FR-16 | User | Compare spending by month, budget and category; compare two categories; view the forecast. **On hold:** prices by shop | The forecast shows how it was computed. Too little data says so | ✅ Done (prices by shop on hold) |
| FR-17 | User | Reorder or hide the sections of Home | Home follows | 🟡 Partly: hiding works; moving Daily amount does nothing, and on wide screens moves across columns do nothing |
| FR-18 | User | Delete the account | After confirmation, the user's data is removed and they are signed out | ✅ Done. If Neon Auth cannot delete the sign-in, the user is only signed out |
| FR-19 | User | Tell K.A.L.L.E.N the expenses of the day to log | It asks what it still needs, such as the budget, wallet or amount, then shows every log with Save / Edit / Not now. Nothing is saved until Save | 🟡 Partly: no AI yet, a practice reply finds one amount; Save / Edit / Not now works |
| FR-20 | User | Ask K.A.L.L.E.N to allocate money into the budgets | It proposes the pesos for each budget, computed by the system, with Save / Edit / Not now | ⬜ Not yet |
| FR-21 | User | Ask K.A.L.L.E.N to create a goal, a saving, an expense or a debt | It asks what it still needs, then shows it with Save / Edit / Not now | 🟡 Partly: goal and debt can be saved, but nothing proposes them yet |
| FR-22 | User | Ask K.A.L.L.E.N to analyze their money and advise them, such as how to save for a motor and where to cut | The answer uses only the user's own logs and totals computed by the system, and says when there is too little data | ⬜ Not yet |
| FR-23 | User | Send K.A.L.L.E.N an image: a payslip, a receipt, a product screenshot, or an image of an utang, a bill or an amount to pay | It reads what it can, asks about what it cannot, and proposes logs with Save / Edit / Not now. A file that is not an image is refused with a message | 🟡 Partly: only images up to 4 MB are accepted; nothing reads them yet |
| FR-24 | User | Turn K.A.L.L.E.N's playful scolding on or off | When on, it teases in Taglish on overspending, a day not logged, or a want the user cannot afford. Never insulting. When off, it stays polite | 🟡 Partly: the switch is saved; teasing is one fixed line on amounts ₱1,000 and up |

## Business rules
<!-- open: rules the app must show or enforce — limits, approvals, states and who moves them -->
**Income and paydays**

- **Paydays** are set during onboarding and edited in settings › payday, because a sahod can come on any day, such as every 10th and 20th. One payday a month is enough. The 15th and the 30th or 31st are only the default. A month without that date uses its last day. A changed date applies from the next payday; paydays already made do not change. A cutoff runs until the day before the next payday
- **Default income** is what matters most: every payday that is on needs one. A bonus or other income is extra and does not change it
- **Turning a payday off** stops it from being made from its date until it is turned on again. Paydays already made stay. All paydays may be off, such as between jobs; the budgets then get money only from new incomes. Turned on again, it starts from its next date, and the missed dates are not made
- **New income** is one-time or recurring, chosen when it is added. A one-time income is allocated by the user, its money "Unassigned" until then. A recurring income has its own date and its own split into the five budgets, set by the user once, and is made on the first visit on or after its date, like a payday
- **Every payday**, the default income and its taxes are made from the setup, on the first visit on or after its date, in order when some were missed. Editing the income of a payday also changes the default for the next ones
- **Onboarding** makes the current payday and the next one. The balance typed for a wallet is saved as its first log, money in with no budget. On a payday, it asks for the balance without that day's sahod

**Budgets and categories**

- **Budgets** are always five: Offering (tithes and offering), Savings (emergency fund, retirement), Expenses (daily and regular expenses), Wants, and Debts (paying utang). Their pesos are computed by the system from the take-home. The percents are one default the user can change, with no presets: Offering 10, Savings 20, Expenses 50, Wants 20, Debts 0. In Manual, the typed pesos stay the same. The largest budget takes the rounding. A change starts the next payday
- **Split by percent or by hand:** chosen during onboarding and changed in settings › preferences, for every payday. By percent, each payday is split on its own. Manual, its money is "Unassigned" until the user splits it into the five budgets. A change starts the next payday
- **Over 100%, or over the take-home:** allowed, with a warning until fixed
- **Categories** are optional and made by the user inside Offering, Savings, Expenses or Wants, such as Food in Expenses. A goal is made the same way inside Savings or Wants, such as a new phone in Wants. A set amount is a part of its budget, not on top of it. When the set amounts are more than the budget, it says so
- **Target and actual:** each log of a category with a set amount keeps that amount as its target, beside what was really added or paid. In a cutoff, less than the target shows what is still missing, and more shows as extra. The extra lowers what is left of the utang or goal, and the set amount of the next payday stays the same
- **Budgets cannot be added, renamed or removed.** A budget the user does not use is set to 0%

**Debts**

- **An utang** lives in Debts. Each payment names the budget its money comes from, picked by the user, never assumed

**End of a cutoff**

- **What is left** from the last cutoff is only shown. It is not added to the next budget. The user can move it to Savings
- **What was overspent** in a budget becomes an utang in Debts on the next payday. It is paid like any utang, from the budget the user picks for each payment

**Computed amounts**

- **Logs** are one list. Each amount is signed: negative is money out, such as a gasto or a payment; positive is money in, such as borrowed cash. Its type is a label the user types, Expense by default, and decides nothing. Its date is when it was logged
- **Wallet balance** = the take-home of its incomes + its logs. A wallet is only a label, like a category
- **Left in a budget** = its share of the take-home + its logs
- **Amount a day** = what is left in the daily budgets (Expenses at the start), less the bills inside them and the utang set to be paid from them, not yet paid, divided by the days left in the cutoff, today included
- **Left to pay** = the set amounts of bills and utang not yet paid in this cutoff
- **Savings (ipon)** = the logs in Savings, shown by wallet
- **Utang left** = its total − its payments. A payment is never more than what is left, and the total cannot go below what is paid. Borrowed cash is money in, in Debts, not income. What is bought on utang is added to its total and lowers the budget only when paid
- **A transfer** between wallets, or **a move** between budgets, is two logs saved together, one out and one in, so it is counted once. Transfers, moves and utang payments are not expenses

**K.A.L.L.E.N**

- It changes nothing until the user taps Save. Every proposal shows what it will save, with Save / Edit / Not now
- It never guesses a total or a price. Totals, what is left and allocations are computed by the system, and K.A.L.L.E.N only reads them
- It asks a question when something it needs is missing or unclear, instead of filling it in
- It reads images only. An image is deleted after it is read
- Its scolding is on by default and can be turned off in the preferences (FR-24)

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

Income and the five budgets are always there. Offering, Savings, Expenses, Wants and Debts are the budgets;
their logs are one list of signed amounts. Each utang in Debts, and each goal, is kept with its own total.

| Data | What it is | Source | Visible to | Changed by |
|------|------------|--------|------------|------------|
| Profile | Google name, email | Google | Owner | Google sign-in |
| Income | Amount, date, wallet, taxes; sahod, recurring or one-time; its day of the month, and on or off | Typed, then repeated each payday or on its own date | Owner | Owner |
| Budgets | Always Offering, Savings, Expenses, Wants and Debts: by percent or manual, and the percent or pesos of each, kept in the preferences | Default, typed, computed | Owner | Owner (percent or pesos only) |
| Categories | Name, note, budget, set amount; a bill, in Expenses | Typed | Owner | Owner |
| Goals | Name, target, set amount, in Savings or Wants | Typed, or proposed by K.A.L.L.E.N | Owner | Owner |
| Debts | Name, total, set amount; each payment and the budget it came from | Typed, overspending, or proposed by K.A.L.L.E.N | Owner | Owner |
| Logs | Each one: type, signed amount, target amount, budget or category, name, note, wallet; dated when logged | Typed, or proposed by K.A.L.L.E.N | Owner | Owner |
| Wallets | Name, note, kind, logo or icon; a label, its balance computed | Picked or typed | Owner | Owner |
| Preferences | Split by percent or manual and the share of each budget, Home layout, K.A.L.L.E.N scolding on or off | Typed | Owner | Owner |
| Chats | What the user and K.A.L.L.E.N said, and its proposals. Images are read, then deleted | Typed, sent | Owner | Owner |

## Backend, sign-in and integrations
<!-- open: its own database (the default) or an API, with the API's base URL per environment; what the user sees when it is down; who signs in, how, and how long a session lasts; outside services that call it (webhooks, sign-in callbacks) and for what; live updates, file uploads, analytics — or "None" for each -->
- **Data:** the app's own PostgreSQL, on Neon, through Prisma. When it is down, the user sees a plain error with a retry
- **Sign-in:** Google only, through Neon Auth, which keeps the users and sessions. Open to any Google account. A session ends after 7 days without use
- **Calls into the app:** the sign-in callback
- **Live updates:** none. **Analytics tracking:** none
- **File uploads:** images only, sent to K.A.L.L.E.N: payslips, receipts, product screenshots, images of utang or bills. No PDFs. Deleted after reading
- **AI:** K.A.L.L.E.N, through a provider (not chosen) with a usage limit per person (not set)

## Constraints and decisions
<!-- open: where it is hosted and how many instances, and anything already fixed by the owner or their organisation -->
- Runs locally for now. Vercel is the intended host; the owner decides the details later
- A modular monolith: one app, three modules that group domains, one database schema per module: `finances`, `settings` and `ai_assistant`
- K.A.L.L.E.N is the `ai-assistant` module of this app and uses LangChain (createAgent)
- There are no releases: the tracker and K.A.L.L.E.N are one scope
