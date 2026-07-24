import type { Locator, Page } from '@playwright/test';

export class PayeesPage {
  readonly page: Page;
  readonly searchBox: Locator;
  readonly emptyMessage: Locator;
  readonly tableHeader: Locator;
  readonly payeeTable: Locator;

  constructor(page: Page) {
    this.page = page;

    this.searchBox = page.getByPlaceholder('Filter payees...');
    this.emptyMessage = page.getByText('No payees', { exact: true });
    this.tableHeader = page.getByText('Name', { exact: true });
    this.payeeTable = page.getByTestId('table');
  }

  async waitFor(...options: Parameters<Locator['waitFor']>) {
    await this.searchBox.waitFor({ state: 'visible', ...options });
    await this.getPayeeRows().first().waitFor({ state: 'visible', ...options });
  }

  async searchFor(payeeName: string) {
    await this.searchBox.fill(payeeName);
  }

  async clearSearch() {
    await this.searchBox.fill('');
  }

  getPayeeRows() {
    return this.payeeTable.getByTestId('row');
  }

  getPayeeRow(payeeName: string) {
    return this.getPayeeRows().filter({ hasText: payeeName });
  }

  async getPayeeCount() {
    return this.getPayeeRows().count();
  }

  async clickCreateRule(payeeName: string) {
    const createRule = this.getPayeeRow(payeeName).getByText('Create rule');
    await createRule.waitFor({ state: 'visible' });
    await createRule.evaluate((el: HTMLElement) => el.click());
  }

  async clickPayeeCheckbox(payeeName: string) {
    const row = this.getPayeeRow(payeeName);
    await row.waitFor({ state: 'visible' });
    // SelectCell is only exposed after hover on desktop payee rows.
    await row.hover();
    await row.locator('> *').first().click();
  }

  getSelectionButton() {
    return this.page.getByRole('main').getByRole('button').first();
  }

  async rightClickNthPayee(idx: number) {
    await this.payeeTable
      .getByTestId('row')
      .nth(idx)
      .click({ button: 'right' });
  }
}
