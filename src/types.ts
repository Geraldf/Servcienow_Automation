export interface ServiceNowConfig {
  instanceUrl: string;
  username: string;
  password: string;
}

export interface FieldUpdate {
  /** The field name as it appears in ServiceNow (e.g. 'short_description', 'state', 'assigned_to') */
  fieldName: string;
  /** The value to set. For reference fields use the display value. */
  value: string;
}

export interface RecordUpdateTask {
  /** ServiceNow table name, e.g. 'incident', 'change_request', 'sc_request' */
  table: string;
  /** Record number, e.g. 'INC0001234'. Use this OR sysId. */
  recordNumber?: string;
  /** Record sys_id. Use this OR recordNumber. */
  sysId?: string;
  /** List of fields to update */
  fields: FieldUpdate[];
}
