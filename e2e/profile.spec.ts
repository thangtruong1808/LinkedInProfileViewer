import { expect, test, type Page } from '@playwright/test';

async function lookupProfile(page: Page, url: string): Promise<void> {
  await page.getByLabel('LinkedIn profile URL').fill(url);
  await page.getByRole('button', { name: 'View profile' }).click();
}

test('loads a fixture profile from a LinkedIn URL', async ({ page }) => {
  await page.goto('/');

  await lookupProfile(page, 'https://www.linkedin.com/in/jane-doe');

  await expect(
    page.locator('[data-slot="card-title"]', { hasText: 'Jane Doe' }),
  ).toBeVisible();
  await expect(
    page.locator('[data-slot="card-description"]', {
      hasText: 'Staff Software Engineer at Northwind',
    }),
  ).toBeVisible();
  await expect(
    page.locator('[data-slot="card-title"]', { hasText: 'Experience' }),
  ).toBeVisible();
  await expect(
    page.locator('[data-slot="card-title"]', { hasText: 'Education' }),
  ).toBeVisible();
  await expect(
    page.locator('[data-slot="card-title"]', { hasText: 'Skills' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Export JSON' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Export PDF' })).toBeVisible();
});

test('shows an invalid URL message without leaving the form', async ({
  page,
}) => {
  await page.goto('/');

  await lookupProfile(page, 'https://example.com/jane');

  await expect(page.getByText('Invalid URL')).toBeVisible();
  await expect(
    page.getByText('Enter a valid LinkedIn profile URL.'),
  ).toBeVisible();
});

test('shows a not-found message for a missing fixture profile', async ({
  page,
}) => {
  await page.goto('/');

  await lookupProfile(page, 'https://www.linkedin.com/in/missing-person');

  await expect(page.getByText('Profile not found')).toBeVisible();
  await expect(
    page.getByText(
      'No public profile was found for this LinkedIn URL. Check the link and try again.',
    ),
  ).toBeVisible();
});

test('shows a data-source error for the fixture failure URL', async ({
  page,
}) => {
  await page.goto('/');

  await lookupProfile(page, 'https://www.linkedin.com/in/source-down');

  await expect(page.getByText('Could not load profile')).toBeVisible();
});

test('compares two fixture profiles with one shared export bar', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Compare two profiles' }).click();

  await page
    .getByLabel('First LinkedIn profile URL')
    .fill('https://www.linkedin.com/in/jane-doe');
  await page
    .getByLabel('Second LinkedIn profile URL')
    .fill('https://www.linkedin.com/in/alex-chen');
  await page.getByRole('button', { name: 'Compare profiles' }).click();

  await expect(
    page.locator('[data-slot="card-title"]', { hasText: 'Jane Doe' }),
  ).toBeVisible();
  await expect(
    page.locator('[data-slot="card-title"]', { hasText: 'Alex Chen' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Export JSON' })).toHaveCount(
    1,
  );
  await expect(page.getByRole('button', { name: 'Export PDF' })).toHaveCount(1);
});
