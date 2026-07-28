export interface WorkingHours {
  start: string | null;
  end: string | null;
  timezone: string;
}

export type CompensationSource =
  | "hourly_rate"
  | "annual_ctc"
  | "lpa"
  | "meta_annual"
  | "missing";

export interface NormalizedEmployee {
  employeeId: string;
  name: string;
  department: string | null;
  role: string | null;

  annualCompensationInr: number | null;
  hourlyCostInr: number | null;
  compensationSource: CompensationSource;

  tenureMonths: number | null;

  workingHours: WorkingHours;

  status: "active" | "terminated";
  terminatedOn: string | null;

  flags: string[];
}

export interface EmployeeQualityReport {
  rawRecords: number;
  uniqueEmployees: number;

  duplicateRecords: number;
  conflictingDuplicates: number;

  missingCompensation: number;
  missingDepartment: number;
  missingWorkingHours: number;
}

export interface EmployeeNormalizationResult {
  employees: NormalizedEmployee[];
  quality: EmployeeQualityReport;
}