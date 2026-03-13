import { Page, expect } from '@playwright/test';
import { ServiceNowConfig, RecordUpdateTask } from './types';

export class ServiceNowPage {
  constructor(private readonly page: Page) {}

  /**
   * Log in to the ServiceNow instance.
   */
  async login(config: ServiceNowConfig): Promise<void> {
    await this.page.goto(`${config.instanceUrl}/login.do`);

    // Fill username and password
    await this.page.locator('#user_name').fill(config.username);
    await this.page.locator('#user_password').fill(config.password);
    await this.page.locator('#sysverb_login').click();

    // Wait until the main ServiceNow frame is loaded
    await this.page.waitForURL(/\/now\/nav\/ui\/classic\//, { timeout: 30_000 });
    console.log('✓ Logged in successfully');
  }

  /**
   * Navigate to a record by record number (e.g. INC0001234) or sys_id.
   */
  async navigateToRecord(config: ServiceNowConfig,task: RecordUpdateTask): Promise<void> {
    const { table, recordNumber, sysId } = task;

    if (!recordNumber && !sysId) {
      throw new Error('Either recordNumber or sysId must be provided');
    }

    if (sysId) {
      await this.page.goto(`/${table}.do?sys_id=${sysId}`);
    } else {
      // Use the list view to find by number field
      const u = `${config.instanceUrl}/${table}_list.do?sysparm_query=number=${recordNumber}`;
      await this.page.goto(u);

      // Click the first result to open the record
      const firstRow = this.page.locator('table.list_table tbody tr').first();
      await firstRow.waitFor({ timeout: 15_000 });
      const rowlink = firstRow.locator('a.linked.formlink').first();
      await expect(rowlink).toBeVisible({ timeout: 5000 });
      await rowlink.click();
    }

    // Wait for the form to be visible
    await this.page.waitForSelector('form#record-form, form.form-horizontal, #angular-app-root', {
      timeout: 20_000,
    });

    console.log(`✓ Navigated to ${table} record: ${recordNumber ?? sysId} (URL: ${this.page.url()})`);
  }

  /**
   * Update a single field on the currently open record form.
   * Handles text inputs, textareas, and select dropdowns.
   */
  async updateField(fieldName: string, value: string): Promise<void> {
    try {
      // ServiceNow field IDs follow the pattern: <table>_<fieldname> or just the fieldname
      // Try common selectors
      const selectors = [
        `[id*="${fieldName}"]`,
        `[name="${fieldName}"]`,
        `[name*="${fieldName}"]`,
        `[data-ref="${fieldName}"]`,
        `[data-ref*="${fieldName}"]`,
        `[data-fieldname="${fieldName}"] input`,
        `[data-fieldname="${fieldName}"] textarea`,
        `[data-fieldname="${fieldName}"] select`,
        `input[name*="${fieldName}"]`,
        `textarea[name*="${fieldName}"]`,
        `select[name*="${fieldName}"]`,
      ];

      let found = false;
      for (const selector of selectors) {
        const el = this.page.locator(selector).first();
        if (await el.isVisible().catch(() => false)) {
          const tagName = await el.evaluate((e) => e.tagName.toLowerCase());

          if (tagName === 'select') {
            await el.selectOption({ label: value });
          } else {
            await el.fill(value);
          }
          found = true;
          console.log(`  ✓ Set field "${fieldName}" = "${value}"`);
          break;
        }
      }

      if (!found) {
        throw new Error(`Field "${fieldName}" not found on the form`);
      }
    } catch (error) {
      console.error(`✖ Error updating field "${fieldName}":`, error);
      throw error;
    }
  }

  /**
   * Save the currently open record by clicking the Save/Update button.
   */
  async saveRecord(): Promise<void> {
    // Try the top-right Save button (UI16/Polaris)
    const saveSelectors = [
      '[data-action="sysverb_update"]',
      '#sysverb_update',
      'button:has-text("Save")',
      'button:has-text("Update")',
    ];

    for (const selector of saveSelectors) {
      const btn = this.page.locator(selector).first();
      if (await btn.isVisible().catch(() => false)) {
        await btn.click();
        await this.page.waitForLoadState('networkidle', { timeout: 15_000 });
        console.log('✓ Record saved');
        return;
      }
    }

    throw new Error('Save/Update button not found on the form');
  }

  /**
   * Perform a full update: navigate to the record, apply all field changes, and save.
   */
  async updateRecord(config: ServiceNowConfig, task: RecordUpdateTask): Promise<void> {
    const label = task.recordNumber ?? task.sysId ?? 'unknown';
    console.log(`\n→ Updating ${task.table} record: ${label}`);

    await this.navigateToRecord(config, task);

    for (const { fieldName, value } of task.fields) {
      await this.updateField(fieldName, value);
    }

    await this.saveRecord();
    console.log(`✓ Done: ${task.table} ${label}\n`);
  }
}
