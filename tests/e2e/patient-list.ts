import { expect, Page } from '@playwright/test';

/** Collapsed directory panels show the title. Footer actions appear after expand. */
export function patientTitle(page: Page, name: string) {
  return page.locator('#records-patients').getByRole('button', { name, exact: true });
}

export async function expandPatient(page: Page, name: string) {
  const title = patientTitle(page, name);
  await expect(title).toBeVisible();
  if ((await title.getAttribute('aria-expanded')) === 'false') await title.click();
}
