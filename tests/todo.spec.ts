import { expect, test } from '@playwright/test';

test('adds, completes, filters, saves and deletes a task', async ({ page }) => {
  await page.goto('/');
  const input = page.getByRole('textbox', { name: 'New task' });
  await input.fill('  Water the plants  ');
  await input.press('Enter');
  const task = page.getByRole('checkbox', { name: 'Water the plants', exact: true });
  await expect(task).not.toBeChecked();
  await expect(page.getByRole('status')).toHaveText('3 items left!');
  await task.check();
  await expect(page.getByRole('status')).toHaveText('2 items left!');
  await page.getByRole('button', { name: 'Active', exact: true }).click();
  await expect(task).toHaveCount(0);
  await page.getByRole('button', { name: 'Completed', exact: true }).click();
  await expect(task).toBeChecked();
  await page.reload();
  await expect(task).toBeChecked();
  await task.uncheck();
  await expect(task).not.toBeChecked();
  await page.getByRole('button', { name: 'Delete Water the plants' }).click();
  await page.reload();
  await expect(task).toHaveCount(0);
});

test('toggles all tasks, clears completed tasks and rejects whitespace', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Complete all tasks' }).click();
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(2);
  await page.getByRole('button', { name: 'Reopen all tasks' }).click();
  await expect(page.getByRole('checkbox', { checked: false })).toHaveCount(2);
  await page.getByRole('button', { name: 'Complete all tasks' }).click();
  await page.getByRole('button', { name: 'Clear completed' }).click();
  await page.reload();
  await expect(page.getByRole('checkbox')).toHaveCount(0);
  const input = page.getByRole('textbox', { name: 'New task' });
  await input.fill('   ');
  await input.press('Enter');
  await expect(page.getByRole('checkbox')).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('0 items left!');
});

test('edits on double click or Enter, saves, and cancels with Escape', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Edit Read a book' }).dblclick();
  const edit = page.getByRole('textbox', { name: 'Edit task' });
  await edit.fill('Read two books');
  await edit.press('Enter');
  const task = page.getByRole('button', { name: 'Edit Read two books' });
  await expect(task).toBeVisible();
  await task.press('Enter');
  await edit.fill('Discard this draft');
  await edit.press('Escape');
  await expect(task).toBeVisible();
  await page.reload();
  await expect(task).toBeVisible();
  await expect(page.getByRole('button', { name: 'Edit Discard this draft' })).toHaveCount(0);
});

test('works on a narrow viewport when randomUUID is unavailable', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => Object.defineProperty(crypto, 'randomUUID', { value: undefined }));
  await page.goto('/');
  await page.getByRole('button', { name: 'Completed', exact: true }).click();
  const input = page.getByRole('textbox', { name: 'New task' });
  await input.fill('Take a walk');
  await input.press('Enter');
  await expect(page.getByRole('button', { name: 'Active', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('checkbox', { name: 'Take a walk' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});
