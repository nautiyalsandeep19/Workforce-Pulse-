const normalizeKey = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

const appMappings: Record<string, string> = {
  gmail: "Gmail",

  outlook: "Outlook",
  "ms outlook": "Outlook",

  excel: "Excel",
  "ms excel": "Excel",
  "microsoft excel": "Excel",

  slack: "Slack",

  salesforce: "Salesforce",
  "sales force": "Salesforce",
  sfdc: "Salesforce",

  zoho: "Zoho CRM",
  "zoho crm": "Zoho CRM",

  powerpoint: "PowerPoint",
  "ms powerpoint": "PowerPoint",
  ppt: "PowerPoint",

  word: "Word",
  "ms word": "Word",
  "microsoft word": "Word",

  chrome: "Chrome",
  "google chrome": "Chrome",

  tally: "Tally",
  "tally erp": "Tally",

  notion: "Notion",
  jira: "Jira",

  zoom: "Zoom",

  whatsapp: "WhatsApp",
  "whatsapp web": "WhatsApp"
};

const taskMappings: Record<string, string> = {
  "email triage": "Email Triage",

  "internal comms": "Internal Communication",
  "internal communication": "Internal Communication",

  "client comms": "Client Communication",
  "client communication": "Client Communication",

  reporting: "Reporting",

  "data entry": "Data Entry",
  "data-entry": "Data Entry",

  recon: "Reconciliation",
  reconciliation: "Reconciliation",

  "crm update": "CRM Updates",
  "crm updates": "CRM Updates",

  "lead entry": "Lead Entry",
  "lead-entry": "Lead Entry",

  "status updates": "Status Updates",

  "pipeline review": "Pipeline Review",

  "vendor mgmt": "Vendor Management",
  "vendor management": "Vendor Management",

  "vendor portals": "Vendor Portals",

  "invoice proc": "Invoice Processing",
  "invoice processing": "Invoice Processing",

  "cal mgmt": "Calendar Management",
  "calendar mgmt": "Calendar Management",
  "calendar management": "Calendar Management",

  research: "Research",

  meetings: "Meetings",
  "internal meeting": "Internal Meeting",
  "client call": "Client Call",

  bookkeeping: "Bookkeeping",

  "gst prep": "GST Filing Prep",
  "gst filing prep": "GST Filing Prep",

  drafting: "Document Drafting",
  "doc drafting": "Document Drafting",
  "document drafting": "Document Drafting",

  notes: "Documentation",
  docs: "Documentation",
  documentation: "Documentation",

  "deck building": "Deck Building",
  "slide building": "Deck Building",

  "ticket updates": "Ticket Updates"
};

export const normalizeApp = (value: string): string => {
  const key = normalizeKey(value);

  if (!key || key === "-" || key === "na") {
    return "Unknown";
  }

  return appMappings[key] ?? toTitleCase(key);
};

export const normalizeTask = (value: string): string => {
  const key = normalizeKey(value);

  if (!key || key === "-" || key === "na") {
    return "Unknown";
  }

  return taskMappings[key] ?? toTitleCase(key);
};

function toTitleCase(value: string): string {
  return value.replace(/\b\w/g, (char) => char.toUpperCase());
}