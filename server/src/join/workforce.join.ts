import type { NormalizedActivity } from "../types/activity.types.js";
import type { NormalizedEmployee } from "../types/employee.types.js";

import type {
  JoinedActivity,
  WorkforceDataset
} from "../types/workforce.types.js";

export function joinWorkforceData(
  activities: NormalizedActivity[],
  employees: NormalizedEmployee[]
): WorkforceDataset {


  const employeeMap = new Map<
    string,
    NormalizedEmployee
  >();

  for (const employee of employees) {
    employeeMap.set(
      employee.employeeId,
      employee
    );
  }

  const joinedActivities: JoinedActivity[] = [];

  const employeesWithActivity = new Set<string>();

  const employeesWithoutMetadata = new Set<string>();

  let matchedActivities = 0;
  let missingMetadataActivities = 0;
  let unknownEmployeeActivities = 0;
  let postTerminationActivities = 0;

  for (const activity of activities) {
    const joinFlags: string[] = [];

  
    if (!activity.employeeId) {
      joinedActivities.push({
        ...activity,

        employee: null,

        labourCostInr: null,

        joinStatus: "unknown_employee",

        joinFlags: [
          "UNKNOWN_EMPLOYEE"
        ]
      });

      unknownEmployeeActivities++;

      continue;
    }

    employeesWithActivity.add(
      activity.employeeId
    );

    // --------------------------------
    // Find HR employee
    // --------------------------------

    const employee =
      employeeMap.get(activity.employeeId);

    // E013 case
    if (!employee) {
      employeesWithoutMetadata.add(
        activity.employeeId
      );

      joinedActivities.push({
        ...activity,

        employee: null,

        labourCostInr: null,

        joinStatus: "missing_metadata",

        joinFlags: [
          "MISSING_EMPLOYEE_METADATA"
        ]
      });

      missingMetadataActivities++;

      continue;
    }

    // --------------------------------
    // Successful match
    // --------------------------------

    matchedActivities++;

    // --------------------------------
    // Department conflict
    // --------------------------------

    if (
      employee.department &&
      activity.department &&
      normalizeDepartment(
        employee.department
      ) !==
        normalizeDepartment(
          activity.department
        )
    ) {
      joinFlags.push(
        "DEPARTMENT_MISMATCH"
      );
    }

    // --------------------------------
    // Termination check
    // --------------------------------

    if (
      employee.status === "terminated" &&
      employee.terminatedOn
    ) {
      const terminatedOn =
        parseTerminationDate(
          employee.terminatedOn
        );

      if (
        terminatedOn &&
        activity.timestamp > terminatedOn
      ) {
        joinFlags.push(
          "POST_TERMINATION_ACTIVITY"
        );

        postTerminationActivities++;
      }
    }

    // --------------------------------
    // Labour cost
    // --------------------------------

    const labourCostInr =
      calculateLabourCost(
        activity.durationMinutes,
        employee.hourlyCostInr
      );

    if (labourCostInr === null) {
      joinFlags.push(
        "MISSING_COMPENSATION"
      );
    }

    // --------------------------------
    // Build joined activity
    // --------------------------------

    joinedActivities.push({
      ...activity,

      employee,

      labourCostInr,

      joinStatus: "matched",

      joinFlags
    });
  }

  // --------------------------------
  // HR records with no activity
  // --------------------------------

  const metadataWithoutActivity =
    employees
      .filter(
        employee =>
          !employeesWithActivity.has(
            employee.employeeId
          )
      )
      .map(
        employee =>
          employee.employeeId
      );

  return {
    activities: joinedActivities,

    employees,

    quality: {
      totalActivities:
        joinedActivities.length,

      matchedActivities,

      missingMetadataActivities,

      unknownEmployeeActivities,

      employeesWithActivity:
        employeesWithActivity.size,

      employeesWithoutMetadata:
        [...employeesWithoutMetadata],

      metadataWithoutActivity,

      postTerminationActivities
    }
  };
}

// --------------------------------
// Labour cost
// --------------------------------

function calculateLabourCost(
  durationMinutes: number,
  hourlyCostInr: number | null
): number | null {
  if (hourlyCostInr === null) {
    return null;
  }

  const hours =
    durationMinutes / 60;

  return round(
    hours * hourlyCostInr,
    2
  );
}

// --------------------------------
// Department normalization
// --------------------------------

function normalizeDepartment(
  value: string
): string {
  const department =
    value
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");

  const mappings: Record<
    string,
    string
  > = {
    cs: "customer support",
    support: "customer support",
    "customer support":
      "customer support",

    ops: "operations",
    operations: "operations",

    finance: "finance",
    sales: "sales",
    hr: "hr",
    marketing: "marketing"
  };

  return (
    mappings[department] ??
    department
  );
}

// --------------------------------
// Termination date
// --------------------------------

function parseTerminationDate(
  value: string
): Date | null {
  /*
   * HRMS gives:
   * 2025-10-22
   *
   * Treat employee as valid through
   * the termination date itself.
   *
   * Activity after 23 Oct 00:00 IST
   * is flagged.
   */

  const match =
    value.match(
      /^(\d{4})-(\d{2})-(\d{2})$/
    );

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  // Next day at 00:00 IST

  const utc =
    Date.UTC(
      year,
      month - 1,
      day + 1,
      0,
      0,
      0
    );

  return new Date(
    utc - 5.5 * 60 * 60 * 1000
  );
}

function round(
  value: number,
  decimals: number
): number {
  const factor =
    10 ** decimals;

  return (
    Math.round(value * factor) /
    factor
  );
}