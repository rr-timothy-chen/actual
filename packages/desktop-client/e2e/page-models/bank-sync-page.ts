import type { Locator, Page } from '@playwright/test';

export class BankSyncPage {
  readonly page: Page;
  readonly mainContent: Locator;
  readonly providersHeading: Locator;
  readonly setupBankSyncButton: Locator;
  readonly serverConnectionMessage: Locator;
  readonly accountTableHeader: Locator;

  constructor(page: Page) {
    this.page = page;
    this.mainContent = page.getByRole('main');
    this.providersHeading = this.mainContent.getByText('Providers');
    this.setupBankSyncButton = page.getByRole('button', {
      name: 'Set up bank sync',
    });
    this.serverConnectionMessage = page.getByText(
      /Connect to an Actual server to set up/,
    );
    this.accountTableHeader = this.mainContent.getByText('Account', {
      exact: true,
    });
  }

  /**
   * Wait for the bank sync page to finish loading. Providers and the
   * account table mount after navigation from the sidebar.
   */
  async waitFor(...options: Parameters<Locator['waitFor']>) {
    await this.providersHeading.waitFor({ state: 'visible', ...options });
    await this.accountTableHeader.waitFor({ state: 'visible', ...options });
  }

  /** @deprecated Use {@link waitFor} instead. */
  async waitToLoad() {
    await this.waitFor();
  }

  getAccountRow(accountName: string) {
    return this.mainContent
      .getByTestId('row')
      .filter({ hasText: accountName });
  }

  getLinkAccountButton(accountName: string) {
    return this.getAccountRow(accountName).getByRole('button', {
      name: 'Link account',
    });
  }

  async clickLinkAccount(accountName: string) {
    const button = this.getLinkAccountButton(accountName);
    await button.waitFor({ state: 'visible' });
    await button.evaluate((el: HTMLElement) => el.click());
  }
}
