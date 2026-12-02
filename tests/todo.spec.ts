import { expect, test } from '@playwright/test';

test('adds, completes, filters, restores and deletes a task', async ({ page }) => {
  await page.goto('/');
  const input = page.getByRole('textbox', { name: '新しいタスク' });
  const add = page.getByRole('button', { name: '追加' });
  await input.fill('　 ');
  await expect(add).toBeDisabled();
  await input.fill('  牛乳を買う  ');
  await input.press('Enter');
  await expect(input).toBeEmpty();
  const task = page.getByRole('checkbox', { name: '牛乳を買う', exact: true });
  await task.check();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2');
  await page.getByRole('button', { name: /未完了/ }).click();
  await expect(task).toHaveCount(0);
  await page.getByRole('button', { name: /完了済み/ }).click();
  await expect(task).toBeChecked();
  await page.reload();
  await expect(task).toBeChecked();
  await task.uncheck();
  await expect(task).not.toBeChecked();
  await page.getByRole('button', { name: '牛乳を買うを削除' }).click();
  await page.reload();
  await expect(task).toHaveCount(0);
});

test('persists an empty list and remains usable on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  for (const title of ['今週の予定を整理する', '散歩に出かける', '本を10ページ読む']) {
    await page.getByRole('button', { name: `${title}を削除` }).click();
  }
  await page.reload();
  await expect(page.getByText('まだタスクがありません。', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: /完了済み/ }).click();
  await expect(page.getByText('完了済みのタスクはありません。')).toBeVisible();
  await page.getByRole('textbox').fill('長'.repeat(120));
  await page.getByRole('button', { name: '追加' }).click();
  await expect(page.getByRole('checkbox', { name: '長'.repeat(120) })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});
