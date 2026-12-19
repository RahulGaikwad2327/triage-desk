import { test, expect } from '@playwright/test';

test('create, reload, search, resolve, filter, and confirm deletion', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('No issues yet.', { exact: false })).toBeVisible();
  await page.getByLabel('Title', { exact: true }).fill('Mobile search shows duplicates');
  await page.getByLabel('Description', { exact: true }).fill('Expected one row per result after clearing filters.');
  await page.getByLabel('Priority', { exact: true }).selectOption('High');
  await page.getByRole('button', { name: 'Create issue' }).click();
  await expect(page.getByRole('heading', { name: 'Mobile search shows duplicates' })).toBeVisible();
  await page.reload();
  await expect(page.getByText('High priority')).toBeVisible();
  await page.getByRole('searchbox', { name: 'Search', exact: true }).fill('not-a-match');
  await expect(page.getByText('No issues match your search and filter.')).toBeVisible();
  await page.getByRole('searchbox', { name: 'Search', exact: true }).clear();
  await page.getByRole('button', { name: 'Edit Mobile search shows duplicates' }).click();
  await page.getByLabel('Status', { exact: true }).selectOption('Resolved');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Issue updated.')).toBeVisible();
  await page.getByLabel('Filter by status').selectOption('Open');
  await expect(page.getByText('No issues match your search and filter.')).toBeVisible();
  await page.getByLabel('Filter by status').selectOption('Resolved');
  await page.getByRole('button', { name: 'Delete Mobile search shows duplicates' }).click();
  await page.getByRole('button', { name: 'Keep issue' }).click();
  await expect(page.getByRole('heading', { name: 'Mobile search shows duplicates' })).toBeVisible();
  await page.getByRole('button', { name: 'Delete Mobile search shows duplicates' }).click();
  await page.getByRole('button', { name: 'Confirm delete' }).click();
  await expect(page.getByText('No issues yet.', { exact: false })).toBeVisible();
});

test('shows an API error and recovers on retry', async ({ page }) => {
  await page.route('**/api/issues', (route) => route.fulfill({ status: 503, json: { error: 'Test: API unavailable.' } }));
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('API unavailable');
  await expect(page.getByRole('button', { name: 'Create issue' })).toBeDisabled();
  await page.unroute('**/api/issues');
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.getByRole('button', { name: 'Create issue' })).toBeEnabled();
});

