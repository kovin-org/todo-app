import { expect, test } from '@playwright/test';

test('creates, completes, saves and deletes a task', async ({ page }) => {
  await page.goto('/');
  const input = page.getByRole('textbox', { name: 'New task' });
  await input.fill('  Water the plants  ');
  await page.getByRole('button', { name: 'Create' }).click();
  const task = page.getByRole('checkbox', { name: 'Water the plants', exact: true });
  await expect(task).not.toBeChecked();
  await task.check();
  await expect(page.getByRole('checkbox', { name: 'Groceries' })).toBeChecked();
  await page.reload();
  await expect(task).toBeChecked();
  await task.uncheck();
  await expect(task).not.toBeChecked();
  await page.getByRole('button', { name: 'Delete Water the plants' }).click();
  await page.reload();
  await expect(task).toHaveCount(0);
});

test('preserves existing tasks and rejects whitespace in an empty list', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('yohaku-tasks') === null) {
      localStorage.setItem('yohaku-tasks', JSON.stringify([{ id: 'existing', title: '以前のタスク', done: true }]));
    }
  });
  await page.goto('/');
  await expect(page.getByRole('checkbox')).toHaveCount(1);
  await expect(page.getByRole('checkbox', { name: '以前のタスク' })).toBeChecked();
  await page.getByRole('button', { name: 'Delete 以前のタスク' }).click();
  await page.reload();
  await expect(page.getByRole('checkbox')).toHaveCount(0);
  const input = page.getByRole('textbox', { name: 'New task' });
  await input.fill('   ');
  await input.press('Enter');
  await expect(page.getByRole('checkbox')).toHaveCount(0);
});

test('edits on click or Enter and cancels with Escape', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Edit Legs day' }).click();
  const edit = page.getByRole('textbox', { name: 'Edit task' });
  await edit.fill('Rest day');
  await edit.press('Enter');
  const task = page.getByRole('button', { name: 'Edit Rest day' });
  await expect(task).toBeVisible();
  await task.press('Enter');
  await edit.fill('Discard this draft');
  await edit.press('Escape');
  await expect(task).toBeVisible();
  await task.press('Enter');
  await edit.fill('   ');
  await edit.press('Tab');
  await expect(task).toBeVisible();
  await page.reload();
  await expect(task).toBeVisible();
});

test('fits a narrow viewport when randomUUID is unavailable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addInitScript(() => Object.defineProperty(crypto, 'randomUUID', { value: undefined }));
  await page.goto('/');
  const input = page.getByRole('textbox', { name: 'New task' });
  const title = 'A'.repeat(150);
  await input.fill(title);
  await input.press('Enter');
  await expect(page.getByRole('checkbox', { name: title })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
