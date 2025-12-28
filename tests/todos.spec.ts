
import { test, expect } from '@playwright/test';
import { TodosPage } from './pages/todos.page';

test.beforeEach(async ({ page }) => {
  const todos = new TodosPage(page);
  await todos.goto();
  await expect(page.getByRole('heading', { name: 'Add a Todo' })).toBeVisible();
});

test('create a simple TODO', async ({ page }) => {
  const todos = new TodosPage(page);
  const list = await todos.todosCount();
  const text = 'Teste' + Date.now().toString();
  await todos.fillTitle(text);
  await todos.fillDetails(text);
  await todos.clickAdd();
  await todos.reloadAndWait();
  await expect(page.locator('//*[@class="todo"]')).toHaveCount((list) + 1);
});

test('create a TODO without title', async ({ page }) => {
  const todos = new TodosPage(page);
  const list = await todos.todosCount();
  await todos.fillDetails(Date.now().toString());
  await todos.page.getByRole('button', { name: 'Add' }).click();
  page.on('dialog', dialog => {
    expect(dialog.message()).toContain('Preencha este campo.');
  });
});

test('create a TODO without details', async ({ page }) => {
  const todos = new TodosPage(page);
  const list = await todos.todosCount();
  await todos.fillTitle(Date.now().toString());
  await todos.page.getByRole('button', { name: 'Add' }).click();
  page.on('dialog', dialog => {
    expect(dialog.message()).toContain('Preencha este campo.');
  });
});

test('delete a TODO', async ({ page }) => {
  const todos = new TodosPage(page);
  let list = await todos.todosCount();
  if ((list) === 0) {
    const text = 'Teste' + Date.now().toString();
    await todos.fillTitle(text);
    await todos.fillDetails(text);
    await todos.clickAdd();
    await todos.reloadAndWait();
    list = await todos.todosCount();
  }
  await todos.deleteFirst();
  await expect(page.locator('//*[@class="todo"]')).toHaveCount((await list) - 1);
});