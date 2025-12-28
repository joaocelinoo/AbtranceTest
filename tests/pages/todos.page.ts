import { Page} from '@playwright/test';

export class TodosPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto() {
    await this.page.goto('');
  }

  async waitForApiTodos() {
    await this.page.waitForResponse(resp =>
      resp.url().includes('/dev/todos?user=AutomatedTest') && resp.request().method() === 'GET' && resp.status() === 200
    );
  }

  async waitForAtLeastOneTodo() {
    await this.page.waitForFunction(() => document.querySelectorAll('.todo').length > 0);
  }

  async todosCount() {
    return this.page.locator('//*[@class="todo"]').count();
  }

  async fillTitle(text: string) {
    await this.page.getByRole('textbox', { name: 'Title' }).fill(text);
  }

  async fillDetails(text: string) {
    await this.page.getByRole('textbox', { name: 'Details' }).fill(text);
  }

  async clickAdd() {
      this.page.getByRole('button', { name: 'Add' }).click()
  }

  async reloadAndWait() {
    await this.page.reload({ waitUntil: 'networkidle' });
    await this.waitForAtLeastOneTodo();
  }

  async deleteFirst() {
    await this.page.getByRole('button', { name: '✖' }).first().click();
  }
}
