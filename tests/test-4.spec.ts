import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://karlstorz.service-now.com/now/nav/ui/classic/params/target/cmdb_ci_sim_card_list.do');
  await page.locator('iframe[name="gsft_main"]').contentFrame().getByRole('searchbox', { name: 'Search column: sim number' }).click();
  await page.locator('iframe[name="gsft_main"]').contentFrame().getByRole('searchbox', { name: 'Search column: sim number' }).fill('89490200002186323094');
  await page.locator('iframe[name="gsft_main"]').contentFrame().getByRole('searchbox', { name: 'Search column: sim number' }).press('Enter'
  );
  const frame = page.frameLocator('#gsft_main');
  //const element = page.locator('#cmdb_ci_sim_card > div.list2_empty-state-list');
 
  const element = frame.locator('.list2_empty-state-list');
  const c = await element.count();
if (await element.count() > 0) {
  console.log('Empty list detected');
}



});