import { chromium, Browser, Page } from 'playwright';
import * as dotenv from 'dotenv';




// Load environment variables
dotenv.config();

// Constants
const SERVICENOW_BASE_URL = 'https://karlstorz.service-now.com';
// Configuration from environment variables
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



// Main function
async function main(): Promise<void> {
    let browser: Browser | null = null;

    try {
        Logger.info('Starting SimPinPukUpdate automation script');

       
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

        // Go to ServiceNow page
        await page.goto('https://karlstorz.service-now.com/cmdb_ci_sim_card_list.do');

        // --- If login is required ---
        // You would need to handle SSO here manually or reuse saved session

        // Wait for iframe to appear
        const frame = await page.frameLocator('#gsft_main');

        // Wait until the list is ready
        await frame.locator('input[type="search"], input.form-control').first().waitFor();

        // Find the first search field and enter text
        const searchField = frame.locator('input[type="search"], input.form-control').first();

        await searchField.click();
        await searchField.fill('12345'); // <-- your search value

        console.log('Search value entered.');

        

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