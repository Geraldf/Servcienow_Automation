import { chromium, Browser, Page } from 'playwright';
import * as dotenv from 'dotenv';
import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';
import { sim_items } from './sim_items';


// Load environment variables
dotenv.config();

// Constants
const SERVICENOW_BASE_URL = 'https://karlstorz.service-now.com';
const HOME_URL = `${SERVICENOW_BASE_URL}/now/nav/ui/classic/params/target/home.do`;
const DASHBOARD_URL = `${SERVICENOW_BASE_URL}/now/nav/ui/classic/params/target/%24pa_dashboard.do`;
const MODELS_LIST_URL = `${SERVICENOW_BASE_URL}/cmdb_hardware_product_model_list.do`;
const SIM_LIST_URL = `${SERVICENOW_BASE_URL}/cmdb_ci_sim_card_list.do`;  
// Configuration from environment variables
const MANUFACTURER = process.env.MANUFACTURER || 'Apple';
const MODEL_CATEGORY = process.env.MODEL_CATEGORY || 'Mobile Device';
const REGIONS = (process.env.REGIONS || 'EMEA,AMER,APAC').split(',');
const OWNER = process.env.OWNER || 'Ulrika Kaiser';
const USEFULL_LIFECYCLE = process.env.USEFULL_LIFECYCLE || '36';
const EXCEL_FILE_PATH = process.env.EXCEL_FILE_PATH || 'sim_data.xlsx';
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





// Function to save data to JSON file
function saveToJsonFile(data: any[], outputFileName: string = 'excel_data.json'): string {
    try {
        const outputPath = path.join(process.cwd(), outputFileName);
        const jsonString = JSON.stringify(data, null, 2);
        fs.writeFileSync(outputPath, jsonString, 'utf-8');
        Logger.success(`Successfully saved ${data.length} records to JSON file: ${outputPath}`);
        return outputPath;
    } catch (error) {
        Logger.error(`Failed to save data to JSON file`, error);
        throw error;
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

        // Navigate to home page
        Logger.info('Navigating to ServiceNow home page');
        await page.goto(HOME_URL, { waitUntil: 'networkidle' });

        // Wait for dashboard to load (login completion)
        Logger.info('Waiting for dashboard to load after login');
        await page.waitForURL(DASHBOARD_URL, { timeout: 60000 });

        // Navigate to models list
        Logger.info('Navigating to hardware product models list');
        await page.goto(SIM_LIST_URL, { waitUntil: 'networkidle' });

       for (let i = 0; i < sim_items.length; i++) {
         const sim = sim_items[i];
            Logger.info(`Processing SIM card record ${i + 1}/${sim_items.length}: Rufnummer ${sim.Rufnummer}, SIM_Karten_Nummer ${sim.SIM_Karten_Nummer}`);
            await page.getByRole('searchbox', { name: 'Search column: sim number' }).fill(sim.SIM_Karten_Nummer);
            await page.getByRole('searchbox', { name: 'Search column: sim number' }).press('Enter');
            // check if list is empty
            const frame = page.frameLocator('#gsft_main');
            const element = frame.locator('.list2_empty-state-list');
            if (await element.count() > 0) {
                console.log('Empty list detected');
            }
            else {
                console.log('SIM card found in ServiceNow');
            }
           

        }
        
      
        Logger.success(`Completed processing ${sim_items.length} SIM card records from TI-Servise data`);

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