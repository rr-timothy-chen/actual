import type { Page } from '@playwright/test';

import { expect, test } from './fixtures';
import { ConfigurationPage } from './page-models/configuration-page';
import { EditRuleModal } from './page-models/edit-rule-modal';
import { Navigation } from './page-models/navigation';
import type { PayeesPage } from './page-models/payees-page';

test.describe('Payees', () => {
  let page: Page;
  let configurationPage: ConfigurationPage;
  let navigation: Navigation;
  let payeesPage: PayeesPage;

  test.beforeEach(async ({ browser }) => {
    page = await browser.newPage();
    navigation = new Navigation(page);
    configurationPage = new ConfigurationPage(page);

    await page.goto('/');
    await configurationPage.createTestFile();

    payeesPage = await navigation.goToPayeesPage();
  });

  test.afterEach(async () => {
    await page?.close();
  });

  test('loads the payees page with search and payee table', async () => {
    await test.step('Verify route and search box', async () => {
      await expect(page).toHaveURL(/\/payees\/?$/);
      await expect(payeesPage.searchBox).toBeVisible();
      await expect(payeesPage.searchBox).toHaveAttribute(
        'placeholder',
        'Filter payees...',
      );
    });

    await test.step('Verify payee table structure', async () => {
      await expect(payeesPage.tableHeader).toBeVisible();
      await expect(payeesPage.getPayeeRows().first()).toBeVisible();
    });
  });

  test('checks the payees page visuals', async () => {
    await expect(page).toMatchThemeScreenshots();

    await payeesPage.searchFor('Fast Internet');
    await expect(page).toMatchThemeScreenshots();
  });

  test('shows Fast Internet in the payee list', async () => {
    await payeesPage.searchFor('Fast Internet');
    await expect(page.getByText('Fast Internet')).toBeVisible();
  });

  test('shows "Create rule" text for a payee', async () => {
    await payeesPage.searchFor('Deposit');
    await expect(page.getByText('Create rule')).toBeVisible();
  });

  test('shows empty state when search matches no payees', async () => {
    await test.step('Search for a non-existent payee', async () => {
      await payeesPage.searchFor('NonExistentPayee123456789');
    });

    await test.step('Verify no-results message', async () => {
      await expect(payeesPage.emptyMessage).toBeVisible();
    });

    await test.step('Verify zero payee rows', async () => {
      await expect(payeesPage.getPayeeRows()).toHaveCount(0);
    });
  });

  test('restores full payee list after clearing search', async () => {
    const initialCount = await payeesPage.getPayeeCount();

    await test.step('Filter payees by name', async () => {
      await payeesPage.searchFor('Fast Internet');
      await expect
        .poll(() => payeesPage.getPayeeCount())
        .toBeLessThan(initialCount);
      await expect.poll(() => payeesPage.getPayeeCount()).toBeGreaterThan(0);
    });

    await test.step('Clear search and verify full list is restored', async () => {
      await payeesPage.clearSearch();
      await expect.poll(() => payeesPage.getPayeeCount()).toBe(initialCount);
    });
  });

  test('opens edit rule modal when create rule is clicked', async () => {
    await test.step('Filter to a payee without rules', async () => {
      // Demo budget gives Fast Internet an existing rule; Deposit shows Create rule.
      await payeesPage.searchFor('Deposit');
      await expect(payeesPage.getPayeeRow('Deposit')).toBeVisible();
      await expect(
        payeesPage.getPayeeRow('Deposit').getByText('Create rule'),
      ).toBeVisible();
    });

    await test.step('Click Create rule on the payee row', async () => {
      await payeesPage.clickCreateRule('Deposit');
    });

    await test.step('Verify edit rule modal is open', async () => {
      const editRuleModal = new EditRuleModal(
        page.getByTestId('edit-rule-modal'),
      );
      await expect(editRuleModal.locator).toBeVisible();
      await editRuleModal.close();
      await expect(editRuleModal.locator).not.toBeVisible();
    });
  });

  test('selects a payee row via checkbox', async () => {
    await test.step('Filter to a single payee row', async () => {
      await payeesPage.searchFor('Fast Internet');
      await expect(payeesPage.getPayeeRows()).toHaveCount(1);
    });

    await test.step('Select the payee via row checkbox', async () => {
      await payeesPage.clickPayeeCheckbox('Fast Internet');
    });

    await test.step('Verify bulk selection action reflects one payee', async () => {
      const selectionButton = payeesPage.getSelectionButton();
      await expect(selectionButton).toBeEnabled();
      await expect(selectionButton).toHaveText(/1 payee/i);
    });
  });

  test('right clicking a payee opens context menu', async () => {
    await payeesPage.searchFor('Fast Internet');
    await payeesPage.rightClickNthPayee(0);
    const menu = page.getByRole('menu');
    await expect(menu).toBeVisible();
    await expect(
      menu.getByRole('button', { name: 'Create rule' }),
    ).toBeVisible();
  });
});
