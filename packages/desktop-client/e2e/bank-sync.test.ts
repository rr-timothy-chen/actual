import type { Page } from '@playwright/test';

import { expect, test } from './fixtures';
import type { BankSyncPage } from './page-models/bank-sync-page';
import { ConfigurationPage } from './page-models/configuration-page';
import { Navigation } from './page-models/navigation';

test.describe('Bank Sync', () => {
  let page: Page;
  let navigation: Navigation;
  let bankSyncPage: BankSyncPage;
  let configurationPage: ConfigurationPage;

  test.beforeEach(async ({ browser }) => {
    page = await browser.newPage();
    navigation = new Navigation(page);
    configurationPage = new ConfigurationPage(page);

    await page.goto('/');
    await configurationPage.createTestFile();

    bankSyncPage = await navigation.goToBankSyncPage();
  });

  test.afterEach(async () => {
    await page?.close();
  });

  test('loads the bank sync page with providers and account table', async () => {
    await test.step('Verify route and main content', async () => {
      await expect(page).toHaveURL(/\/bank-sync\/?$/);
      await expect(bankSyncPage.mainContent).toBeVisible();
    });

    await test.step('Verify providers section', async () => {
      await expect(bankSyncPage.providersHeading).toBeVisible();
    });

    await test.step('Verify account table header', async () => {
      await expect(bankSyncPage.accountTableHeader).toBeVisible();
    });
  });

  test('shows disabled bank sync setup when not connected to a server', async () => {
    await test.step('Verify setup button is disabled', async () => {
      await expect(bankSyncPage.setupBankSyncButton).toBeVisible();
      await expect(bankSyncPage.setupBankSyncButton).toBeDisabled();
    });

    await test.step('Verify server connection guidance', async () => {
      await expect(bankSyncPage.serverConnectionMessage).toBeVisible();
    });
  });

  test('lists demo accounts in the bank sync account table', async () => {
    await test.step('Verify known demo accounts are listed', async () => {
      await expect(bankSyncPage.getAccountRow('Bank of America')).toBeVisible();
      await expect(bankSyncPage.getAccountRow('Ally Savings')).toBeVisible();
    });
  });

  test('shows link account action for unlinked demo accounts', async () => {
    await test.step('Verify Link account button on demo account', async () => {
      await expect(
        bankSyncPage.getLinkAccountButton('Bank of America'),
      ).toBeVisible();
    });
  });

  test('opens link account modal when link account is clicked', async () => {
    await test.step('Click Link account on a demo account', async () => {
      await bankSyncPage.clickLinkAccount('Bank of America');
    });

    await test.step('Verify link account modal', async () => {
      await expect(
        page.getByRole('heading', { name: 'Link account' }),
      ).toBeVisible();
      await expect(
        page.getByText('Choose a bank sync provider to connect this account.'),
      ).toBeVisible();
    });

    await test.step('Close modal', async () => {
      await page.getByRole('button', { name: 'Close' }).click();
      await expect(
        page.getByRole('heading', { name: 'Link account' }),
      ).not.toBeVisible();
    });
  });

  test('checks the page visuals', async () => {
    await bankSyncPage.waitFor();
    await expect(page).toMatchThemeScreenshots();
  });
});
