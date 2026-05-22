import { test, expect } from '@playwright/test';

const URL = "https://karlstorz.service-now.com/await page.getByRole('combobox', { name: 'Field value has changed since' }).click();

await page.getByRole('searchbox', { name: 'Mandatory - must be populated' }).click();
await page.getByRole('combobox', { name: 'Mandatory - must be populated' }).fill('Ulrika Kaiser');
await page.getByRole('combobox', { name: 'Mandatory - must be populated' }).press('Enter');
await page.getByRole('textbox', { name: 'Comments Additional' }).click();
await page.getByRole('textbox', { name: 'Comments Additional' }).fill('d');"

test('test', async ({ page }) => {
   

});