import { test, expect } from '@playwright/test';
import { bypassLoginAsDoctor } from './auth-helpers';
import { expandPatient, patientTitle } from './patient-list';

test.beforeEach(async ({ page, request }) => {
  await request.post('/api/admin/reset');
  await bypassLoginAsDoctor(page);
});

test('manage patients screen lists all patients from the SQLite database', async ({ page }) => {
  await page.goto('/');

  await expect(patientTitle(page, 'Emma Thompson')).toBeVisible();
  await expect(patientTitle(page, 'David Miller')).toBeVisible();
  await expect(patientTitle(page, 'Sophie Bennett')).toBeVisible();

  // Status is not shown on list panels
  const emmaCard = page.locator('.sd-panel').filter({ hasText: 'Emma Thompson' });
  await expect(emmaCard.getByText('Active', { exact: true })).toHaveCount(0);
  await expandPatient(page, 'Emma Thompson');
  await expect(emmaCard.getByRole('textbox', { name: 'NHS number' })).toHaveValue('945 128 4567');
  await expect(emmaCard.getByRole('textbox', { name: 'Address' })).toHaveValue(/12 Oakfield Road/);

  await page.getByRole('button', { name: 'Open Profile: Emma Thompson' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/patients\/p-emma-thompson$/);
  await expect(
    page.getByRole('heading', { name: 'Emma Thompson', exact: true }).locator('..').getByText('Active', { exact: true }),
  ).toBeVisible();
});

test('patient profile shows visits and prescriptions loaded from the database', async ({ page }) => {
  await page.goto('/patients/p-emma-thompson');

  await expect(page.getByRole('heading', { name: 'Patient Profile' })).toBeVisible();
  // Seeded visit and prescription data
  await expect(page.getByText('Tension headache').first()).toBeVisible();
  // The Edit Prescription action cell repeats the medication name.
  await expect(page.getByRole('cell', { name: 'Medication Amlodipine 5mg Tablets' })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Medication Ibuprofen 200mg Tablets' })).toBeVisible();

  // Basic and contact details are transposed read-only matrices in view mode
  const basicDetails = page.locator('#basic-details-content');
  await expect(basicDetails.getByRole('row', { name: 'Sex Female' })).toBeVisible();
  await expect(page.locator('#contact-details-content').getByRole('row', { name: /^Phone / })).toBeVisible();
  await expect(page.locator('.details-matrix').getByRole('textbox')).toHaveCount(0);

  // Basic and contact details collapse together
  const toggle = page.getByRole('button', { name: 'Contact Details' });
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await toggle.click();
  await expect(page.getByRole('button', { name: 'Basic Details' })).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByText('Penicillin (rash), Pollen (seasonal)')).toBeHidden();
  await toggle.click();
  await expect(page.getByText('Penicillin (rash), Pollen (seasonal)')).toBeVisible();

  // Visit cards open the read-only SurveyJS dynamic-panel record
  await page.getByRole('button', { name: /View visit details: GP Consultation, 18\/04\/2024/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Visit Details' });
  await expect(dialog.getByLabel('Visit Date')).toBeVisible();
  await expect(dialog.getByRole('textbox', { name: 'Diagnosis' })).toHaveValue('Tension headache');
  // Read-only records are always expanded: no collapse toggle on the panel
  await expect(dialog.locator('.sd-element__title--expandable')).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Close dialog' }).click();
  await expect(dialog).toBeHidden();
});

test('medications registry iterates prescriptions of all patients from the database', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Medication', exact: true }).click();

  await expect(page.getByText('Practice Medication Overview')).toBeVisible();
  await expect(page.getByRole('cell', { name: /Amlodipine 5mg Tablets/ })).toBeVisible();
  await expect(page.getByRole('cell', { name: /Ibuprofen 200mg Tablets/ })).toBeVisible();
  await expect(page.getByRole('cell', { name: /Salbutamol 100mcg Inhaler/ })).toBeVisible();
  // Read-only cells render in view mode as plain text
  await expect(page.locator('#records-medications tbody').getByRole('textbox')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Next' })).toBeEnabled();
});

test('medications registry filters, sorts, clears filters, and exposes row actions', async ({ page }) => {
  await page.goto('/medications');

  const table = page.getByRole('table');
  const search = page.getByRole('textbox', { name: 'Search' });
  await search.fill('Emma');
  await expect(table.getByRole('row')).toHaveCount(3);
  await expect(table.getByRole('cell', { name: 'Amlodipine 5mg Tablets' })).toBeVisible();
  await expect(table.getByRole('cell', { name: 'Ibuprofen 200mg Tablets' })).toBeVisible();
  await expect(table.getByRole('cell', { name: 'Salbutamol 100mcg Inhaler' })).toHaveCount(0);

  await search.fill('671 490 2814');
  await expect(table.getByRole('row')).toHaveCount(2);
  await expect(table.getByRole('cell', { name: 'Salbutamol 100mcg Inhaler' })).toBeVisible();
  await search.fill('salbutamol');
  await expect(table.getByRole('row')).toHaveCount(2);

  await search.fill('');
  await page.getByRole('button', { name: 'Status', exact: true }).click();
  await page.getByRole('option', { name: 'Completed', exact: true }).click();
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(table.getByRole('row')).toHaveCount(2);
  await expect(table.getByRole('cell', { name: 'Ibuprofen 200mg Tablets' })).toBeVisible();

  await page.getByRole('button', { name: /Clear All/ }).click();
  const patientHeader = table.getByRole('columnheader', { name: /Patient/ });
  await page.getByRole('button', { name: 'Sort by Patient' }).click();
  if ((await patientHeader.getAttribute('aria-sort')) !== 'descending') {
    await page.getByRole('button', { name: 'Sort by Patient' }).click();
  }
  await expect(patientHeader).toHaveAttribute('aria-sort', 'descending');
  const sortedNames = table.locator('tbody td[title="Patient"]');
  const firstName = (await sortedNames.nth(0).innerText()).trim();
  const secondName = (await sortedNames.nth(1).innerText()).trim();
  expect(firstName.localeCompare(secondName, 'en', { sensitivity: 'base' })).toBeGreaterThanOrEqual(0);

  await search.fill('Amlodipine');
  const emmaRow = table.getByRole('row', { name: /Amlodipine 5mg Tablets/ });
  await emmaRow.getByRole('button', { name: 'Open Profile: Emma Thompson' }).click();
  await expect(page).toHaveURL(/\/patients\/p-emma-thompson$/);
  await page.goto('/medications');
  await page.getByRole('button', { name: 'View Medication Record' }).first().click();
  const recordDialog = page.getByRole('dialog', { name: 'Medication Record' });
  await expect(recordDialog).toBeVisible();
  await expect(recordDialog.getByRole('textbox', { name: 'Medication', exact: true })).toHaveValue('Amlodipine 5mg Tablets');
  await expect(recordDialog.getByText('Once daily', { exact: true })).toBeVisible();
  await expect(recordDialog.locator('.sd-element__title--expandable')).toHaveCount(0);
  await expect(recordDialog.getByText('Amlodipine 5mg Tablets — Active')).toBeVisible();
  await recordDialog.getByRole('button', { name: 'Close dialog' }).click();
  await expect(recordDialog).toBeHidden();
});

test('the demo dock switches to the dark theme and toggles SurveyJS outlines', async ({ page }) => {
  await page.goto('/manage');
  const dock = page.getByRole('toolbar', { name: 'Demo Tools' });
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('.search-panel')).toHaveAttribute('data-survey-component', 'SurveyJS renders this');

  await dock.getByRole('button', { name: 'Switch Theme' }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');

  const outlines = dock.getByRole('button', { name: 'Highlight SurveyJS' });
  await expect(outlines).toHaveAttribute('aria-pressed', 'true');
  await outlines.click();
  await expect(outlines).toHaveAttribute('aria-pressed', 'false');
  await expect(html).toHaveAttribute('data-survey-outlines', 'false');
});
