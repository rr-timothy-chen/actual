# E2E Test Plan — Actual Budget (QE Take-Home)

**Author:** Timothy Chen  
**Date:** July 24, 2026  
**Scope:** Desktop Playwright E2E — Bank Sync and Payees  
**Repository:** [actualbudget/actual](https://github.com/actualbudget/actual) (fork)

---

## 1. Executive summary

This submission extends the existing TypeScript Playwright E2E suite in
`packages/desktop-client/e2e/` for two desktop features with the clearest
coverage gaps: **Bank Sync** and **Payees**.

Bank Sync previously had only a single visual regression test. Payees had basic
search and context-menu coverage but lacked strong negative tests, search-restore
behavior, create-rule modal entry from the row, and row selection.

Implementation follows repository conventions: page objects, `./fixtures`,
`ConfigurationPage.createTestFile()` (demo budget), state-based waits, and
`test.step()` for multi-stage flows. Mobile tests were used as a **gap
reference**, not copied blindly — desktop Bank Sync has no account search
filter, and Payees uses inline table editing rather than a separate edit page.

---

## 2. Approach and conventions

| Principle | How it was applied |
|---|---|
| Extend, don't rebuild | Modified existing spec files and page models only |
| Page Object Model | Locators and actions in `e2e/page-models/` |
| Demo data | All tests use "Try the demo" via `createTestFile()` |
| Synchronization | `waitFor`, `expect`, `expect.poll` — no fixed timeouts |
| Trace readability | `test.step()` labels each stage of multi-step flows |
| Assertions | Verify URLs, text, counts, disabled state, modals — not screenshots alone |

**Run commands:**

```bash
yarn workspace @actual-app/web run playwright test bank-sync.test.ts
yarn workspace @actual-app/web run playwright test payees.test.ts
```

---

## 3. Feature 1: Bank Sync (desktop)

### 3.1 What was already tested

| Existing asset | Coverage |
|---|---|
| `bank-sync.test.ts` | 1 test: `checks the page visuals` (VRT screenshot only) |
| `page-models/bank-sync-page.ts` | Empty — only `waitToLoad()` |
| `bank-sync.mobile.test.ts` | Search, empty search, visuals (mobile viewport) |

**Gap:** Desktop Bank Sync had **no behavioral tests** — no page structure, account
list, link flow, or no-server state. Mobile search tests could not be ported
because the desktop UI has no account filter/search.

### 3.2 Why Bank Sync was chosen

- Thinnest desktop coverage in the suite (1 visual test only)
- Clear, demo-budget-friendly flows (unlinked accounts + link modal)
- Desktop-specific behavior worth testing independently of mobile
- Page model was nearly empty — high impact for minimal churn

### 3.3 New and updated tests

| ID | Test name | Type | Preconditions | Steps | Expected result |
|---|---|---|---|---|---|
| BS-01 | `loads the bank sync page with providers and account table` | Smoke | Demo budget loaded | Navigate to Bank Sync (More → Bank Sync) | URL `/bank-sync`; main content visible; **Providers** section; **Account** table header visible |
| BS-02 | `shows disabled bank sync setup when not connected to a server` | Negative / edge | Demo budget, no sync server | Observe Providers section | **Set up bank sync** button visible and **disabled**; server connection guidance text visible |
| BS-03 | `lists demo accounts in the bank sync account table` | Functional | Demo budget with open accounts | Inspect account table rows | **Bank of America** and **Ally Savings** visible |
| BS-04 | `shows link account action for unlinked demo accounts` | Functional | Unlinked demo accounts present | Find demo account row | **Link account** button visible on row |
| BS-05 | `opens link account modal when link account is clicked` | Functional | On Bank Sync page | Click **Link account** on Bank of America; close modal | Modal heading **Link account**; text "Choose a bank sync provider…"; modal closes |
| — | `checks the page visuals` | VRT (existing) | Demo budget | Load page | Screenshot match (no-op unless `VRT=true`) |

### 3.4 Page model changes

**File:** `e2e/page-models/bank-sync-page.ts`

- Locators: `mainContent`, `providersHeading`, `setupBankSyncButton`, `serverConnectionMessage`, `accountTableHeader`
- Methods: `waitFor()`, `getAccountRow()`, `getLinkAccountButton()`, `clickLinkAccount()`
- Navigation: `goToBankSyncPage()` awaits `waitFor()` before returning

### 3.5 Out of scope

- Real bank provider setup (requires sync server and credentials)
- Provider cards (`data-testid="bank-sync-provider-*"`) — only render when server is online
- Mobile bank sync (covered in `bank-sync.mobile.test.ts`)
- Sync errors, auth failures, network error banners

---

## 4. Feature 2: Payees (desktop)

### 4.1 What was already tested

| Existing test | What it checked | Limitation |
|---|---|---|
| `checks the payees page visuals` | Screenshots | No structural or behavioral assertions |
| `shows Fast Internet in the payee list` | Search finds a payee | Happy path only |
| `shows "Create rule" text for a payee` | Text visible on Deposit | Does not click or open modal |
| `filters out unrelated payees` | `No payees` message | Weak negative test — no row count; fragile locator |
| `right clicking a payee opens context menu` | Context menu + Create rule | Right-click path only |

**Mobile reference (`payees.mobile.test.ts`):** empty state with zero rows, search
clear/restore, payee edit page navigation — desktop lacked equivalent depth.

**Page model before:** `searchBox`, `searchFor()`, `rightClickNthPayee()` only.

### 4.2 Why Payees was chosen

- Meaningful gap vs mobile and vs existing desktop tests
- Builds naturally on an existing spec file and page model
- Mix of smoke, negative, and functional tests demonstrates test-planning judgment
- Desktop UX differs from mobile (inline table, hover-to-expose checkbox) — shows product understanding

### 4.3 New and updated tests

| ID | Test name | Type | Preconditions | Steps | Expected result |
|---|---|---|---|---|---|
| PY-01 | `loads the payees page with search and payee table` | Smoke | Demo budget loaded | Navigate to Payees | URL `/payees`; search box with placeholder `Filter payees...`; **Name** header; ≥1 payee row |
| PY-02 | `shows empty state when search matches no payees` | Negative | On Payees page | Search `NonExistentPayee123456789` | Message **No payees** visible; payee row count = **0** |
| PY-03 | `restores full payee list after clearing search` | Functional | Full payee list loaded | Record count → search `Fast Internet` → clear search | Filtered count < initial; after clear, count = initial |
| PY-04 | `opens edit rule modal when create rule is clicked` | Functional | Payee without rules | Search **Deposit** → click row **Create rule** → close modal | `edit-rule-modal` visible; closes cleanly |
| PY-05 | `selects a payee row via checkbox` | Functional | Single filtered row | Search Fast Internet → hover row → click checkbox | Selection button enabled; text matches `/1 payee/i` |

**Kept unchanged:** visuals, Fast Internet search, Create rule text, context menu.

**Replaced:** `filters out unrelated payees` → PY-02 (stronger empty-state test).

### 4.4 Product notes affecting test design

| Observation | Test impact |
|---|---|
| Demo **Fast Internet** has **1 associated rules** | PY-04 uses **Deposit** (shows **Create rule**) |
| Desktop select checkbox requires **row hover** | PY-05 hovers before clicking first column |
| Desktop empty message is **No payees** (not mobile's `No payees found.`) | PY-02 uses exact desktop copy |
| Payees edit inline in table — no `/payees/:id` edit page on desktop | Did not port mobile edit-page test |

### 4.5 Page model changes

**File:** `e2e/page-models/payees-page.ts`

- Locators: `emptyMessage`, `tableHeader`, `payeeTable`
- Methods: `waitFor()`, `clearSearch()`, `getPayeeRows()`, `getPayeeRow()`, `getPayeeCount()`, `clickCreateRule()`, `clickPayeeCheckbox()`, `getSelectionButton()`
- Navigation: `goToPayeesPage()` awaits `waitFor()` before returning

### 4.6 Out of scope

- Full rule creation flow (covered in `rules.test.ts`)
- Payee merge, delete, favorite, orphaned-payee filter
- Inline payee rename via `InputCell`
- Mobile payees (`payees.mobile.test.ts`)
- VRT snapshot updates

---

## 5. Coverage summary (before vs after)

| Area | Before | After |
|---|---|---|
| Bank Sync desktop tests | 1 (visual only) | 6 (5 behavioral + 1 visual) |
| Bank Sync page model | ~12 lines | Full locators + account/link helpers |
| Payees desktop tests | 5 (mostly shallow) | 9 (5 new/upgraded + 4 kept) |
| Payees page model | 3 methods | 10+ methods |
| Negative / empty state | 1 weak payees test | Bank Sync no-server + payees empty with row count |
| End-to-end interactions | None on Bank Sync | Link account modal; create rule modal; row selection |

---

## 6. Files changed

| File | Change |
|---|---|
| `packages/desktop-client/e2e/bank-sync.test.ts` | Added BS-01–BS-05 |
| `packages/desktop-client/e2e/page-models/bank-sync-page.ts` | Extended page model |
| `packages/desktop-client/e2e/payees.test.ts` | Added PY-01–PY-05; replaced weak empty-state test |
| `packages/desktop-client/e2e/page-models/payees-page.ts` | Extended page model |
| `packages/desktop-client/e2e/page-models/navigation.ts` | `waitFor()` after Bank Sync and Payees navigation |

---

## 7. Test execution and results

Run locally from repository root:

```bash
yarn workspace @actual-app/web run playwright test bank-sync.test.ts payees.test.ts
```

Expected: all tests in both files pass against the demo budget with Chromium.

---

## 8. Mapping to assignment criteria

| Criterion | Evidence in this plan |
|---|---|
| Gap analysis | Sections 3.1, 4.1 — what existed vs what was missing |
| Product understanding | Demo payee rule counts, no-server Bank Sync, desktop vs mobile UX |
| Sound structure | Page models hold reusable logic; specs orchestrate flows |
| Meaningful assertions | URLs, disabled buttons, row counts, modal headings — not just "element exists" |
| Reliable synchronization | `waitFor`, `expect.poll`, hover-before-click |
| Readable traces | `test.step()` on all multi-stage tests |
| Extend existing suite | Same fixtures, patterns, and file layout as upstream |
