import { expect, test } from '@playwright/test';

test('adds, completes, filters, saves and deletes a task', async ({ page }) => {
  await page.goto('/');
  const input = page.getByRole('textbox', { name: '新しいタスク' });
  await input.fill('  植物に水をやる  ');
  await page.getByRole('button', { name: '追加' }).click();
  const task = page.getByRole('checkbox', { name: '植物に水をやる', exact: true });
  await expect(task).not.toBeChecked();
  await expect(page.getByRole('progressbar')).toHaveAttribute('value', '40');
  await task.check();
  await expect(page.getByRole('progressbar')).toHaveAttribute('value', '60');
  await page.getByRole('button', { name: '未完了' }).click();
  await expect(task).toHaveCount(0);
  await page.getByRole('button', { name: '完了済み' }).click();
  await expect(task).toBeChecked();
  await page.reload();
  await expect(task).toBeChecked();
  await task.uncheck();
  await expect(task).not.toBeChecked();
  await page.getByRole('button', { name: '植物に水をやるを削除' }).click();
  await page.reload();
  await expect(task).toHaveCount(0);
});

test('keeps an empty list across reloads and rejects whitespace', async ({ page }) => {
  await page.goto('/');
  const deletes = page.getByRole('button', { name: /を削除$/ });
  await expect(deletes).toHaveCount(4);
  for (let index = 0; index < 4; index++) await deletes.first().click();
  await page.reload();
  await expect(page.getByRole('status')).toContainText('タスクはまだありません');
  const input = page.getByRole('textbox', { name: '新しいタスク' });
  await input.fill('   ');
  await input.press('Enter');
  await expect(page.getByRole('status')).toContainText('タスクはまだありません');
  await expect(page.getByRole('progressbar')).toHaveAttribute('value', '0');
});

test('works on a narrow viewport when randomUUID is unavailable', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => Object.defineProperty(crypto, 'randomUUID', { value: undefined }));
  await page.goto('/');
  await page.getByRole('button', { name: '完了済み' }).click();
  const input = page.getByRole('textbox', { name: '新しいタスク' });
  await input.fill('散歩する');
  await input.press('Enter');
  await expect(page.getByRole('heading', { name: '未完了' })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: '散歩する' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});
