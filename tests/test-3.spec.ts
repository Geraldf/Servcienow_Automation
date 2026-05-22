import { test, expect } from '@playwright/test';
const SERVICENOW_BASE_URL = 'https://karlstorz.service-now.com';
const HOME_URL = `${SERVICENOW_BASE_URL}/now/nav/ui/classic/params/target/home.do`;
const DASHBOARD_URL = `${SERVICENOW_BASE_URL}/now/nav/ui/classic/params/target/%24pa_dashboard.do`;
const MODELS_LIST_URL = `${SERVICENOW_BASE_URL}/cmdb_hardware_product_model_list.do`;
const SIM_LIST_URL = `${SERVICENOW_BASE_URL}/cmdb_ci_sim_card_list.do`;  
/
test('test', async ({ page }) => {
  await page.goto('https://karlstorz.service-now.com/now/nav/ui/classic/params/target/cmdb_ci_sim_card_list.do%3Fsysparm_userpref_module%3De5d6b1798389e69055fbbe78beaad319%26sysparm_clear_stack%3Dtrue');
  await page.waitForURL(DASHBOARD_URL, { timeout: 60000 });
  await page.goto(SIM_LIST_URL, { waitUntil: 'networkidle' });
  await page.getByRole('searchbox', { name: 'Search column: sim number' }).fill('89490200001702506109');
  await page.getByRole('searchbox', { name: 'Search column: sim number' }).press('Enter');
  
});
// Navigate to home page
        
        
