import type { NormalizedActivity } from "./activity.types.js";
import type { NormalizedEmployee } from "./employee.types.js";

export interface JoinedActivity extends NormalizedActivity {
  employee: NormalizedEmployee | null;

  labourCostInr: number | null;

  joinStatus:
    | "matched"
    | "missing_metadata"
    | "unknown_employee";

  joinFlags: string[];
}

export interface JoinQualityReport {
  totalActivities: number;

  matchedActivities: number;
  missingMetadataActivities: number;
  unknownEmployeeActivities: number;

  employeesWithActivity: number;

  employeesWithoutMetadata: string[];
  metadataWithoutActivity: string[];

  postTerminationActivities: number;
}

export interface WorkforceDataset {
  activities: JoinedActivity[];
  employees: NormalizedEmployee[];

  quality: JoinQualityReport;
}