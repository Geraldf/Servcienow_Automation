import { chromium, Browser, Page } from 'playwright';
import * as dotenv from 'dotenv';
import { items } from './model_items';

// Load environment variables
dotenv.config();

// Constants
const SERVICENOW_BASE_URL = 'https://karlstorz.service-now.com';
const HOME_URL = `${SERVICENOW_BASE_URL}/now/nav/ui/classic/params/target/home.do`;
const DASHBOARD_URL = `${SERVICENOW_BASE_URL}/now/nav/ui/classic/params/target/%24pa_dashboard.do`;
const MODELS_LIST_URL = `${SERVICENOW_BASE_URL}/cmdb_hardware_product_model_list.do`;

// Configuration from environment variables
const MANUFACTURER = process.env.MANUFACTURER || 'Apple';
const MODEL_CATEGORY = process.env.MODEL_CATEGORY || 'Mobile Device';
const REGIONS = (process.env.REGIONS || 'EMEA,AMER,APAC').split(',');
const OWNER = process.env.OWNER || 'Ulrika Kaiser';
const USEFULL_LIFECYCLE = process.env.USEFULL_LIFECYCLE || '36';

// Logger utility
class Logger {
    static info(message: string) {
        console.log(`[INFO] ${new Date().toISOString()}: ${message}`);
    }

    static error(message: string, error?: any) {
        console.error(`[ERROR] ${new Date().toISOString()}: ${message}`, error);
    }

    static success(message: string) {
        console.log(`[SUCCESS] ${new Date().toISOString()}: ${message}`);
    }
}

// Helper function to select regions
async function selectRegions(page: Page, regions: string[]): Promise<void> {
    const regionTextbox = await page.getByRole('textbox', { name: 'Select target record for' });
    await regionTextbox.click();

    for (const region of regions) {

        
        await page.getByRole('combobox', { name: 'Select target record for Available in Region' }).click();
        await page.getByRole('combobox', { name: 'Select target record for Available in Region' }).fill(region);
        await page.getByRole('combobox', { name: 'Select target record for Available in Region' }).press('Enter');
        Logger.info(`Selected region: ${region}`);
    }
}

// Helper function to create a single model
async function createModel(page: Page, modelName: string): Promise<void> {
    Logger.info(`Creating model: ${modelName}`);

    // Click New button
    await page.getByRole('button', { name: 'New' }).click();
    await page.waitForLoadState('networkidle');

    // Manufacturer selection
    await page.getByRole('searchbox', { name: 'Manufacturer Manufacturer of' }).click();
    await page.getByRole('combobox', { name: 'Manufacturer Manufacturer of' }).fill(MANUFACTURER);
    await page.getByRole('combobox', { name: 'Manufacturer Manufacturer of' }).press('Enter');

    // Navigate through tabs
    await page.locator('body').press('Tab');
    await page.getByRole('button', { name: 'Look up value for field: Manufacturer' }).press('Tab');
    await page.getByRole('button', { name: 'Preview record for field: Manufacturer' }).press('Tab');
    await page.getByRole('button', { name: 'Name of the model', exact: true }).press('Tab');

    // Fill model name
    await page.getByRole('textbox', { name: 'Name Name of the model' }).click();
    await page.getByRole('textbox', { name: 'Name Name of the model' }).fill(modelName);
    await page.getByRole('textbox', { name: 'Name Name of the model' }).press('Tab');

    // Fill short description
    await page.getByRole('textbox', { name: 'Short description Short' }).click();
    await page.getByRole('textbox', { name: 'Short description Short' }).fill(modelName);

    // fill lifecycle if enabled
    if (USEFULL_LIFECYCLE) {
        await page.getByRole('textbox', { name: 'Useful life (months)' }).click();
        await page.getByRole('textbox', { name: 'Useful life (months)' }).fill(USEFULL_LIFECYCLE);
        await page.getByRole('textbox', { name: 'Useful life (months)' }).press('Tab');
    }

    // Model category selection
    await page.getByRole('button', { name: 'Unlock Model categories ,' }).click();
    await page.getByRole('textbox', { name: 'Select target record for' }).click();
    await page.getByRole('combobox', { name: 'Select target record for' }).fill(MODEL_CATEGORY);
    await page.getByRole('combobox', { name: 'Select target record for' }).press('Enter');

    // Region selection
    await page.getByRole('button', { name: 'Unlock Available in Region ,' }).click();
    await selectRegions(page, REGIONS);

    // Owner selection
    await page.getByRole('searchbox', { name: 'Mandatory - must be populated' }).click();
    await page.getByRole('combobox', { name: 'Mandatory - must be populated' }).fill('Ulrika Kaiser');
    await page.getByRole('combobox', { name: 'Mandatory - must be populated' }).press('Enter');
    await page.getByRole('textbox', { name: 'Comments Additional' }).click();
    // Save the model
    await page.locator('body').press('Tab');
    await page.waitForTimeout(500);
    await page.locator('#sysverb_insert').click();
    await page.waitForTimeout(500);
    await page.waitForLoadState('networkidle');

    Logger.success(`Successfully created model: ${modelName}`);
}

// Main function
async function main(): Promise<void> {
    let browser: Browser | null = null;

    try {
        Logger.info('Starting MobileModels automation script');

        // Launch browser
        browser = await chromium.launch({
            headless: false,
            channel: 'msedge',
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });

        const context = await browser.newContext({
            viewport: { width: 1280, height: 720 }
        });

        const page = await context.newPage();

        // Navigate to home page
        Logger.info('Navigating to ServiceNow home page');
        await page.goto(HOME_URL, { waitUntil: 'networkidle' });

        // Wait for dashboard to load (login completion)
        Logger.info('Waiting for dashboard to load after login');
        await page.waitForURL(DASHBOARD_URL, { timeout: 60000 });

        // Navigate to models list
        Logger.info('Navigating to hardware product models list');
        await page.goto(MODELS_LIST_URL, { waitUntil: 'networkidle' });

        // Process each model
        Logger.info(`Starting to create ${items.length} models`);
        for (let i = 0; i < items.length; i++) {
            const modelName = items[i];
            Logger.info(`Processing model ${i + 1}/${items.length}: ${modelName}`);

            try {
                await createModel(page, modelName);
                // Small delay between creations to avoid overwhelming the server
                await page.waitForTimeout(1000);
            } catch (error) {
                Logger.error(`Failed to create model: ${modelName}`, error);
                // Continue with next model instead of stopping
            }
        }

        Logger.success(`Completed processing ${items.length} models`);

    } catch (error) {
        Logger.error('An error occurred during execution', error);
        throw error;
    } finally {
        if (browser) {
            Logger.info('Closing browser');
            await browser.close();
        }
    }
}

// Run the script
main().catch((error) => {
    Logger.error('Script failed with error', error);
    process.exit(1);
});