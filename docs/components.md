# Shared components

Import each as a default export: `import CustomRow from '@/components/custom/custom-row';`. The file name is the component name in kebab-case. `?` marks an optional prop. **C** marks a client component; a function prop can only be passed from a client component.

## Page identity

Every page looks like part of one app. Check a new page against this list. The words on it come from [wording.md](wording.md).

1. **Header:** the app header shows the page title, the only `h1`. A page inside another shows its parent as a link. `lib/page-trail.ts` holds the titles and parents: add a new page there, and never repeat the title in the page
2. **Lead:** a page opens with one answer, in `CustomLead`: the main number, the words that name it, and one or two plain lines
3. **Surfaces:** white `rounded-2xl` cards on the grey ground, without borders or shadows. Charcoal is for the sidebar, the primary button and the active page. No dark cards
4. **Groups:** `CustomSection` for the heading, `gap-6` between groups, `gap-2` to `gap-3` inside one
5. **Radius:** `rounded-2xl` for cards and dialogs, `rounded-xl` for tiles and fields, `rounded-lg` for buttons
6. **Rows:** icon, name, an optional bar, amount, chevron, at least 48 px tall. The whole row is the button or the link
7. **Color:** gold means progress, the user's own numbers in a chart, or Add expense. Red (`text-warning`) is for every amount shown with a minus, anything over budget, and errors. Nothing else has a color
8. **Buttons:** one filled button in a view, the others `outline`, minor links underlined. Icon buttons have no ground until hover
9. **One page, one screen:** on a computer a page fits 1275 × 654 with the sidebar open. A long list scrolls inside its card. History is the exception
10. **Both themes:** use the tokens only, and look at the page in light and dark

### Where things go

| Page | Holds |
|---|---|
| Home | What is left now, and the last 7 days |
| Transactions: History, Paydays, Budgets, one budget | What happened, and what is left in each budget |
| Analytics | Spending in one month against another |
| Settings: Salary, Budgets, Wallets | How the money is set up. Salary, percentages and wallets are edited here only, in a dialog on the same page |

Add expense is an action, not a page: it opens over the page the user is on. To link to an editor in Settings, use `SETTINGS_EDITS.salary` or `SETTINGS_EDITS.budgets` from `lib/routes.ts`.

### Charts

Charts share `chart-styles.ts`, `CustomChartTooltip` and `CustomChartBar`.

- The user's own data is gold, with a light gold area under a line. The data it is compared with is a thin charcoal line
- Today is marked by a bold label, not by another color. Money still to spend is a dashed outline
- The axis and its labels are the same in every chart, and a legend sits beside its chart
- A day chart shows 7 days at most. No forecasts

## Layout conventions

- `(portal)/layout.tsx` already renders `<main>`, the gutters, the max width and the bottom-bar space. A page renders none of these: start with `<div className="flex flex-col gap-6">`. Every page has the same width, `max-w-7xl`. Pages outside `(portal)` render their own `<main>`.
- `CustomRow` and `CustomUsageRow` render an `<li>`: always wrap them in `<ul>`.
- An icon prop is an element, not a component: `icon={<Receipt />}`. The icon of a wallet, budget or category is `<CustomIcon name={wallet.icon} />`, by its name from `lib/icon-names.ts`.
- Links that look like buttons use `CustomLinkButton`, not `Button` with `render`, which would announce the link as a button. For another kind of link, such as `CustomExpenseLink`, use `className={getLinkButtonClasses('default')}` from `link-button-classes.ts`.
- `Button` from `components/ui` needs `className="min-h-12 px-4 text-base"`, plus `border-input` when `variant="outline"`. Icon-only: `className={ICON_BUTTON_CLASSES}` from `icon-button-classes.ts` (48 px, no ground until hover), a `size-6` icon, an `aria-label` and a `Tooltip`. An icon beside text in a button is `size-5`. In a form, everything but the submit button needs `type="button"`.
- An underlined text action, such as "Rename" beside a title, is `CustomTextButton`.
- Never put `text-total` or `text-display` in the same `cn()` call as a text color: `cn` drops the size. Use a plain `className` string for them.
- On charcoal use `text-surface-dark-foreground`, `text-surface-dark-muted`, `text-brand-bright` and `text-warning-bright`. The focus ring turns gold inside `bg-surface-dark` by itself.
- Routes come from `@/lib/routes`: `ROUTES.signIn, terms, privacy, onboarding, home, transactions, newExpense, wallets, insights, settings`, `TRANSACTION_VIEWS.logs, paydays, budgets` and `getBudgetRoute(name)`.
- Toasts: `import { toast } from 'sonner'`. The kind sets the color: `success` (green) for saved, added or paid, `info` (blue) for removed, skipped, hidden or undone, `error` (crimson) for what failed. `toast.success('Expense saved', { description, action: { label: 'Undo', onClick } })`. An error stays until closed: `toast.error(title, { description, duration: Infinity })`.
- A form that saves uses `useDraftForm` from `lib/`, and a single action, such as a delete, uses `useRunAction`. Both show the error toast themselves.

## Page parts

| Component | Props | Use |
|---|---|---|
| `CustomLead` | `value: string`, `words?: string`, `children?: ReactNode`, `isWarning?: boolean`, `isLive?: boolean` | The answer a page opens with. `value` is already formatted; `children` are `<p>` lines below it. `isLive` announces changes |
| `CustomSection` | `title: string`, `status?: ReactNode`, `action?: ReactNode`, `children: ReactNode` | A group under an `h2`. `status` is a short grey text beside the title |
| `CustomHeaderSlot` **C** | `children: ReactNode` | Puts a control of the page in the app header, beside the account, such as the month in Analytics |
| `CustomPageHeader` | `title: string`, `description?: ReactNode`, `backHref?: string`, `backLabel?: string` (default `Back`), `action?: ReactNode` | The `h1` of a page outside the portal, such as Terms. Portal pages get theirs from the app header |
| `CustomViewTabs` | `label: string`, `tabs: { href: string; label: string; isActive: boolean }[]`, `className?: string`, `shouldScrollToTop?: boolean` (`false`) | Views of one page, kept in the URL. Set `shouldScrollToTop` when the tabs stay on screen while the page scrolls. They are links in a `<nav>`, and `label` names it for screen readers |
| `CustomLinkButton` | `href: string`, `children: ReactNode`, `variant?: 'default' \| 'outline' \| 'ghost'`, `className?: string` | A link that looks like a 48 px button |
| `CustomTextButton` | The props of `Button` without `variant` and `size` | An underlined text action, 48 px tall. `type` is `button` unless set |
| `CustomExpenseLink` **C** | The props of `Link` without `href` and `onNavigate`, `target?: { budgetId: string; categoryId: string }` | The unstyled link behind every "Add expense". A click opens the popup, with the budget and category of `target` picked; a new tab opens `ROUTES.newExpense` |
| `CustomLogo` | `size?: number` (32), `title?: string` (`Tracker`; `''` when decorative), and SVG props | The logo |
| `CustomIcon` | `name: IconName \| WalletLogoName`, `size?: number` (18) | The icon of a wallet, budget or category, decorative: keep the name beside it. A bank or e-wallet logo is an `<img>` of `public/wallets/<name>.svg`, so only `size` changes its size, not a rule on `svg` |

## Rows and progress

| Component | Props | Use |
|---|---|---|
| `CustomCardList` | `children: ReactNode` | The white card around rows, a `<ul>` with hairlines. Its children are `<li>` |
| `CustomCardRow` **C** | `label: string`, `icon: ReactNode`, `name: string`, `detail?: ReactNode`, `share?: number`, `trailing?: ReactNode`, `onClick: () => void` | A row that opens a dialog. `label` is what a screen reader says, such as "Edit BPI". `share` draws a grey bar from 0 to 100 |
| `CustomRow` | `title: string`, `detail?: ReactNode`, `trailing?: ReactNode`, `href?: string`, `action?: ReactNode`, `icon?: ReactNode` | A hairline `<li>`. With `href` the whole row is the link; `action` stays clickable on its own. A chevron shows when there is `href` and no `action` |
| `CustomUsageRow` | `name: string`, `detail?: string`, `trailing: ReactNode`, `value?: number`, `note?: ReactNode`, `isWarning?: boolean`, `href?: string`, `action?: ReactNode` | An `<li>` for a budget or category: what is used of an amount, with a bar and a note. Without `value` there is no bar. `isWarning` turns `trailing` and the bar crimson, so the words must say why |
| `CustomDivisionBar` | `parts: { key: string; name: string; share: number }[]`, `isOnDark?: boolean` | One bar split between the budgets, with its own legend below. The order of `parts` sets the colors, so keep it the same everywhere. `share` is any number: the widths are relative |
| `CustomProgressBar` | `value: number`, `label: string`, `tone?: 'brand' \| 'warning'`, `isOnDark?: boolean` | A bar from 0 to 100; values outside are clamped. `label` is for screen readers. Set `isOnDark` inside a dark card |

## States

| Component | Props | Use |
|---|---|---|
| `CustomEmptyState` | `icon: ReactNode`, `title: string`, `hint: string`, `action?: ReactNode` | Empty, or no results with a Clear filters action |
| `CustomErrorState` **C** | `title: string`, `hint: string`, `onRetry: () => void` | A failed page or section. `error.tsx` receives `{ retry }`: pass `onRetry={retry}` |
| `CustomPageSkeleton` | `rows?: number` (4) | `loading.tsx` and `Suspense` fallbacks |

## Fields

All are **C** and controlled. All take `id: string`, `label: string` and `error?: string`, except `CustomChoiceChips` and `CustomBudgetTiles`, which take `legend` for `label`. `value` and `onChange` are strings, except in the switch. The error is linked to the input and announced.

| Component | More props | Use |
|---|---|---|
| `CustomTextField` | `value: string`, `onChange: (value: string) => void`, `hint?: string`, `isDisabled?: boolean`, `placeholder?`, `onBlur?: () => void`, `type?: 'text' \| 'search'`, `inputMode?: 'text' \| 'numeric' \| 'decimal'`, `autoComplete?: string` (`off`), `maxLength?: number` | One line of text, a search, or a count with `inputMode="numeric"` |
| `CustomMoneyField` | `value: string`, `onChange: (value: string) => void`, `hint?: string`, `isDisabled?: boolean`, `placeholder?` (`0`), `onBlur?: () => void` | An amount with a ₱ prefix. The value is the raw text: parse it with `moneySchema` |
| `CustomAmountInput` | `value: string`, `onChange: (value: string) => void`, `hint?: string`, `hasAutoFocus?: boolean` | The one big amount a form is about, such as an expense. `label` is for screen readers only. The value is raw text, as in `CustomMoneyField` |
| `CustomDateField` | `value: string`, `onChange: (value: string) => void`, `hint?: string`, `isDisabled?: boolean`, `placeholder?`, `onBlur?: () => void`, `min?: string`, `max?: string` | A native date, `YYYY-MM-DD` or `''` |
| `CustomSelectField` | `value: string`, `onChange: (value: string) => void`, `options: { value: string; label: string }[]`, `hint?: string`, `isDisabled?: boolean`, `placeholder?` (`Choose one`) | One choice from a list. `value=''` shows the placeholder, so an "All" or "None" option needs a real value such as `all` |
| `CustomChoiceChips` | `legend: string`, `value: Value \| ''`, `onChange: (value: Value) => void`, `options: { value: Value; label: string; icon?: ReactNode }[]`, `children?: ReactNode` | One choice from a few, all visible. `Value` is a string type, taken from `options`. `children` go after the last chip, such as a New button |
| `CustomBudgetTiles` | `legend: string`, `value: string`, `onChange: (budgetId: string) => void`, `budgets: { id: string; name: string; icon?: IconName }[]` | One budget, as tiles with the icon above the name. Use it instead of a dropdown of budgets |
| `CustomSwitchField` | `value: boolean`, `onChange: (value: boolean) => void`, `hint?: string`, `isDisabled?: boolean` | On or off |

`CustomSubmitButton` closes a form: `label: string`, `isPending: boolean`, `pendingLabel?: string` (`Saving…`). It is full width, and disabled while pending.

`CustomMoreDetails` **C** holds the optional fields of a form, closed until tapped: `children: ReactNode`, `label?: string` (`More details`), `preview?: string`, `isInitiallyOpen?: boolean`, `hasError?: boolean`. `preview` shows the current values while it is closed. `hasError` opens it, so the focus can reach the field with the error.

Something picked has a charcoal border and a check, never a fill. On a `label` with a hidden radio, add `group/pick relative` and `PICKED_CLASSES` (`picked-classes.ts`), and put `<CustomPickedMark />` last inside it. The check sits on the corner, so nothing moves when it appears.

## Dialogs

Both are **C**. Content is unmounted on close, so state kept in a child form resets by itself.

| Component | Props | Use |
|---|---|---|
| `CustomDialog` | `open: boolean`, `onOpenChange: (open: boolean) => void`, `title: string`, `description?: string`, `children: ReactNode`, `isFullScreenOnPhone?: boolean`, `initialFocusId?: string` | Bottom sheet below `md`, dialog from `md`. Set `isFullScreenOnPhone` for Add expense. Content that carries `data-dialog-width="wide"` widens the dialog from `max-w-lg` to `max-w-3xl`, from `md`. It has its own close button, moves above the phone keyboard, and goes dark while another dialog is open over it. `initialFocusId` is the id of the field that gets the cursor |
| `CustomConfirmDialog` | `open: boolean`, `onOpenChange: (open: boolean) => void`, `title: string`, `description: string`, `confirmLabel: string`, `onConfirm: () => void` | Before something that cannot be undone. It closes itself after `onConfirm` |

`CustomDialogActions` keeps the buttons of a long form at the bottom of its dialog while the fields scroll: `children: ReactNode`, last in the `<form>`.

## Charts

| Component | Props | Use |
|---|---|---|
| `CustomChartTooltip` | `title: string`, `rows: { label: string; amount: string; isComparison?: boolean; isBelowZero?: boolean }[]` | The dark box on a chart. `isBelowZero` turns the amount red |
| `CustomChartBar` | `kind: 'spent' \| 'planned' \| 'empty'`, `percent?: number`, `className?: string`, `children?: ReactNode` | One bar: gold, a dashed outline, or a short grey mark |

`chart-styles.ts` holds the line, area and axis styles for recharts and SVG.

## Month

| Component | Props | Use |
|---|---|---|
| `CustomMonthSelect` **C** | `month: string`, `months: string[]`, both `YYYY-MM`, `shouldScrollToTop?: boolean` (`false`) | Sets `?month=` and keeps the other search params. `shouldScrollToTop` is the same as in `CustomViewTabs` |

## Shell, used only by the portal layout

`CustomSavedSidebar` (from `lg`) takes no props. It reads the saved state from a cookie through `saved-sidebar-state.ts`, so render it inside `<Suspense>`, with `CustomSidebar` as the fallback.

`CustomSidebar` **C** takes `isInitiallyCollapsed?: boolean`. `CustomSidebarToggle` **C**, in the app header, slides it down to icons with tooltips through `stores/sidebar-store.ts`, and `sidebar-state.ts` keeps the choice in the cookie.

`CustomSavedAppHeader` takes `account: ReactNode`, shown on the right at every size. On the left it has the logo below `md`, or a back link on a page with a parent, the sidebar toggle from `lg`, and `CustomPageTitle`. The layout gives it `CustomSignedIn` from the `settings` domain, the initial of the user, which opens a menu with the name, email and Sign out. It reads the same cookie, so render it inside `<Suspense>`, with `CustomAppHeader` as the fallback. Its height is the `--spacing-header` token in `globals.css`: something that sticks below it uses `top-header`.

`CustomIconRail` (`md` to `lg`) and `CustomBottomNav` (below `md`) take no props. `CustomNavPill` marks the active page in the bottom bar with a filled pill: `isActive: boolean`, `children: ReactNode`.

`CustomAddExpense`, from the `transactions` domain, is the Add expense popup. The layout renders it once, and `stores/add-expense-store.ts` opens it.

Their parts are `CustomNavList`, `CustomNavLink`, `CustomNavLinkItem`, `CustomNavLinkActive`, `CustomSidebarLink`, `CustomAddExpenseLink`, `CustomBarItems`, `sidebar-label-classes.ts` and `nav-items.ts`: `SIDE_ITEMS` for the sidebar and rail, `BAR_START_ITEMS` and `BAR_END_ITEMS` for the two sides of Add in the bottom bar. `CustomField` and `field-ids.ts` are the parts of the fields, and `division-classes.ts` holds the colors of `CustomDivisionBar`.
