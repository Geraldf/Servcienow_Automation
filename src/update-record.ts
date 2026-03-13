/**
 * Standalone script entry point.
 * Usage: ts-node src/update-record.ts [tasks-file.json]
 *
 * Defaults to tasks/tasks.json if no argument is provided.
 */
import { chromium } from 'playwright';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';
import { ServiceNowPage } from './servicenow';
import { ServiceNowConfig, RecordUpdateTask } from './types';

dotenv.config();

async function main(): Promise<void> {
  const config: ServiceNowConfig = {
    instanceUrl: process.env.SN_INSTANCE_URL ?? '',
    username: process.env.SN_USERNAME ?? '',
    password: process.env.SN_PASSWORD ?? '',
  };

  if (!config.instanceUrl || !config.username || !config.password) {
    console.error('Missing required environment variables. Copy .env.example to .env and fill in your values.');
    process.exit(1);
  }

  const tasksFile = process.argv[2] ?? path.join(__dirname, '..', 'tasks', 'tasks.json');
  if (!fs.existsSync(tasksFile)) {
    console.error(`Tasks file not found: ${tasksFile}`);
    process.exit(1);
  }

  const tasks: RecordUpdateTask[] = JSON.parse(fs.readFileSync(tasksFile, 'utf-8'));
  console.log(`Loaded ${tasks.length} task(s) from ${tasksFile}`);

  const browser = await chromium.launch({ headless: false, channel: 'msedge' });
  const context = await browser.newContext();
  const page = await context.newPage();
  const sn = new ServiceNowPage(page);

  try {
    await sn.login(config);

    for (const task of tasks) {
      await sn.updateRecord(config,task);
    }

    console.log('All tasks completed successfully.');
  } catch (err) {
    console.error('Error during automation:', err);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main();
