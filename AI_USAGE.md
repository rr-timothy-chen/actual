# AI Interaction Summary — QE Take-Home

**Author:** Timothy Chen  
**Date:** July 24, 2026

---

## Session overview

| Field | Detail |
|---|---|
| **Tool used** | Cursor IDE with Claude (AI coding agent) |
| **Purpose** | QE take-home: explore Actual Budget’s Playwright E2E suite, identify coverage gaps, implement Bank Sync + Payees desktop tests, write test plan and usage documentation |
| **Files modified** | Yes — see [Files modified](#files-modified) |

---

## Interaction 1 — E2E suite discovery

| Field | Detail |
|---|---|
| **My prompt** | Analyze `packages/desktop-client/e2e`, page models, and `playwright.config.ts`. Summarize framework, fixtures, coverage, conventions. Do not modify files. |
| **Useful output** | Map of fixtures (`test`/`expect` from `./fixtures`), demo setup via `createTestFile()`, page model pattern, mobile vs desktop test files, Bank Sync desktop severely under-tested |
| **Friction / mistakes** | Accidentally pasted prompt into terminal once (shell errors); no code impact |
| **Validation** | Read config and sample tests (`accounts.test.ts`, `bank-sync.test.ts`); compared with mobile counterparts |
| **Files modified** | No |

---

## Interaction 2 — Negative test coverage

| Field | Detail |
|---|---|
| **My prompt** | Does the E2E suite have negative test cases? |
| **Useful output** | Mostly empty-search / filter cases; Bank Sync desktop had none; real error-path testing sparse |
| **Friction / mistakes** | None |
| **Validation** | Grep across `e2e/*.test.ts` for empty state, `not.toBeVisible`, disabled buttons |
| **Files modified** | No |

---

## Interaction 3 — Assignment scoping

| Field | Detail |
|---|---|
| **My prompt** | Explain QE take-home requirements from PDF + repo: problem, deliverables, plan, gaps, what to avoid. No code. |
| **Useful output** | Clear scope: extend existing TypeScript suite, test plan, AI log, fork only; recommended Bank Sync as primary gap |
| **Friction / mistakes** | None |
| **Validation** | Read assignment PDF; confirmed against repo structure |
| **Files modified** | No |

---

## Interaction 4 — Test design & implementation plans

| Field | Detail |
|---|---|
| **My prompt** | Translate solution to testing design doc; generate implementation plans for Bank Sync (Feature 1) and Payees (Feature 2, PY-01–PY-05) |
| **Useful output** | BS-01–BS-05 and PY-01–PY-05 test matrices, page model APIs, phased implementation order |
| **Friction / mistakes** | AI initially suggested porting **mobile Bank Sync search** to desktop and **mobile payee edit-page navigation** to desktop — both wrong for desktop UI |
| **Validation** | Read `BankSync/index.tsx`, `MobileBankSyncPage.tsx`, `ManagePayees.tsx`, `PayeeTableRow.tsx`; confirmed desktop has no bank sync search and inline payee edit |
| **Files modified** | No (planning only) |

---

## Interaction 5 — Bank Sync implementation

| Field | Detail |
|---|---|
| **My prompt** | Implement BS-01–BS-05 for the Bank Sync desktop page using the existing Playwright TypeScript patterns. Reuse page models, avoid fixed timeouts, and do not modify product source. |
| **Useful output** | Extended `bank-sync-page.ts`, updated `navigation.goToBankSyncPage()`, added 5 behavioral tests + kept visual test |
| **Friction / mistakes** | Agent could not run Playwright in Cursor shell (hook blocked); I ran tests locally myself |
| **Validation** | Local `yarn workspace @actual-app/web run playwright test bank-sync.test.ts` |
| **Files modified** | Yes — `bank-sync.test.ts`, `page-models/bank-sync-page.ts`, `page-models/navigation.ts` |

---

## Interaction 6 — Payees implementation

| Field | Detail |
|---|---|
| **My prompt** | Implement Payees PY-01–04 and PY-05 |
| **Useful output** | Extended `payees-page.ts`, added smoke/negative/functional tests, replaced weak `filters out unrelated payees` |
| **Friction / mistakes** | **PY-04:** AI used Fast Internet for Create rule — demo has **1 associated rules**, not Create rule → timeout. **PY-05:** Checkbox click without hover left selection at “No payees selected” |
| **Validation** | Headed Playwright run; pasted failure output + error-context snapshots back to AI; re-ran after fixes (Deposit payee + hover before checkbox click) |
| **Files modified** | Yes — `payees.test.ts`, `page-models/payees-page.ts`, `page-models/navigation.ts` |

---

## Interaction 7 — Documentation

| Field | Detail |
|---|---|
| **My prompt** | Explain coverage/reasoning; create `TEST_PLAN.md`; create `AI_USAGE_LOG.md`; fix author name |
| **Useful output** | Full test plan, detailed AI log, coverage narrative for submission |
| **Friction / mistakes** | AI set author to “Yuru Chen” from filesystem path `yuruchen` — corrected to **Timothy Chen** |
| **Validation** | Grep repo for “Yuru”; reviewed plan against actual test files |
| **Files modified** | Yes — `TEST_PLAN.md`, `AI_USAGE_LOG.md`, `AI_USAGE.md` |

---

## Key takeaways

| What worked | What required human verification |
|---|---|
| Fast codebase orientation and boilerplate matching repo patterns | Desktop vs mobile UI differences |
| Structured test plans and page model scaffolding | Demo data assumptions (Fast Internet vs Deposit) |
| Debugging help from Playwright error context | Running tests locally (agent shell could not execute Playwright) |
| Documentation drafts | Correct author name and product-specific locators |

---

## Files modified

| File | Change |
|---|---|
| `packages/desktop-client/e2e/bank-sync.test.ts` | Added BS-01–BS-05 behavioral tests |
| `packages/desktop-client/e2e/page-models/bank-sync-page.ts` | Extended page model |
| `packages/desktop-client/e2e/payees.test.ts` | Added PY-01–PY-05; upgraded empty-state test |
| `packages/desktop-client/e2e/page-models/payees-page.ts` | Extended page model |
| `packages/desktop-client/e2e/page-models/navigation.ts` | `waitFor()` after Bank Sync / Payees navigation |
| `TEST_PLAN.md` | Created — test plan deliverable |
| `AI_USAGE_LOG.md` | Created — detailed prompt/friction log |
| `AI_USAGE.md` | Created — this summary |

**Not modified:** `fixtures.ts`, `playwright.config.ts`, product source, mobile test files, upstream repo (fork-only work).

---

## Final local validation

I ran the following tests locally before submission:

```bash
yarn workspace @actual-app/web run playwright test bank-sync.test.ts --browser=chromium
yarn workspace @actual-app/web run playwright test payees.test.ts --browser=chromium
```

**Results:** 6/6 passed (bank-sync), 9/9 passed (payees)

AI was used to accelerate repo exploration, test design, implementation drafts, and debugging. I manually validated AI output by reading the relevant source files, comparing desktop and mobile UI behavior, running targeted Playwright tests locally, and correcting incorrect assumptions before submission.
