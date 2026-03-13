import { test } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';
import { ServiceNowPage } from '../src/servicenow';
import { ServiceNowConfig, RecordUpdateTask } from '../src/types';

dotenv.config();

const config: ServiceNowConfig = {
  instanceUrl: process.env.SN_INSTANCE_URL ?? '',
  username: process.env.SN_USERNAME ?? '',
  password: process.env.SN_PASSWORD ?? '',
};

// Load tasks from tasks/tasks.json (override with TASKS_FILE env var)
const tasksFile = process.env.TASKS_FILE ?? path.join(__dirname, '..', 'tasks', 'tasks.json');
const tasks: RecordUpdateTask[] = JSON.parse(fs.readFileSync(tasksFile, 'utf-8'));

test.beforeAll(() => {
  if (!config.instanceUrl || !config.username || !config.password) {
    throw new Error('Missing required env vars: SN_INSTANCE_URL, SN_USERNAME, SN_PASSWORD');
  }
});

test('Login to ServiceNow', async ({ page }) => {
  const sn = new ServiceNowPage(page);
  await sn.login(config);
});

for (const task of tasks) {
  const label = task.recordNumber ?? task.sysId ?? 'record';
  test(`Update ${task.table} ${label}`, async ({ page }) => {
    const sn = new ServiceNowPage(page);
    await sn.login(config);
    await sn.updateRecord(task);
  });
}
