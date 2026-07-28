import {
  CompensationSource,
  EmployeeNormalizationResult,
  NormalizedEmployee,
  WorkingHours
} from "../types/employee.types.js";

type RawEmployee = Record<string, any>;



function normalizeCompensation(
  raw: RawEmployee
): {
  annual: number | null;
  hourly: number | null;
  source: CompensationSource;
} {
  const hourlyRate =
    toNullableNumber(raw.hourly_rate_inr);

  if (hourlyRate !== null) {
    return {
      annual:
        hourlyRate * DEFAULT_ANNUAL_HOURS,

      hourly: hourlyRate,

      source: "hourly_rate"
    };
  }

  const annualCTC =
    toNullableNumber(raw.annual_ctc_inr);

  if (annualCTC !== null) {
    return {
      annual: annualCTC,

      hourly:
        annualCTC / DEFAULT_ANNUAL_HOURS,

      source: "annual_ctc"
    };
  }

  const lpa =
    toNullableNumber(raw.salary_LPA);

  if (lpa !== null) {
    const annual = lpa * 100000;

    return {
      annual,

      hourly:
        annual / DEFAULT_ANNUAL_HOURS,

      source: "lpa"
    };
  }

  const metaAnnual =
    toNullableNumber(
      raw.meta?.compensation?.annual
    );

  if (metaAnnual !== null) {
    return {
      annual: metaAnnual,

      hourly:
        metaAnnual / DEFAULT_ANNUAL_HOURS,

      source: "meta_annual"
    };
  }

  return {
    annual: null,
    hourly: null,
    source: "missing"
  };
}

function normalizeWorkingHours(
  value: unknown
): WorkingHours {
  if (!value) {
    return {
      start: null,
      end: null,
      timezone: "Asia/Kolkata"
    };
  }

  if (
    typeof value === "object" &&
    value !== null
  ) {
    const hours =
      value as Record<string, unknown>;

    return {
      start: normalizeTime(hours.start),
      end: normalizeTime(hours.end),

      timezone:
        typeof hours.timezone === "string"
          ? hours.timezone
          : "Asia/Kolkata"
    };
  }

  if (typeof value === "string") {
    const [start, end] =
      value.split("-");

    return {
      start: normalizeTime(start),
      end: normalizeTime(end),
      timezone: "Asia/Kolkata"
    };
  }

  return {
    start: null,
    end: null,
    timezone: "Asia/Kolkata"
  };
}

function normalizeTime(
  value: unknown
): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const time = value.trim();

  if (!time) {
    return null;
  }

  const parts = time.split(":");

  const hour = Number(parts[0]);
  const minute =
    Number(parts[1] ?? 0);

  if (
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return null;
  }

  return `${String(hour).padStart(2, "0")}:${String(
    minute
  ).padStart(2, "0")}`;
}

function normalizeNullableString(
  value: unknown
): string | null {
  if (
    typeof value !== "string" ||
    !value.trim()
  ) {
    return null;
  }

  return value.trim();
}

function toNullableNumber(
  value: unknown
): number | null {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : null;
}

function hasConflict(
  a: NormalizedEmployee,
  b: NormalizedEmployee
): boolean {
  return (
    a.department !== b.department ||
    a.role !== b.role ||
    a.annualCompensationInr !==
      b.annualCompensationInr ||
    a.tenureMonths !== b.tenureMonths ||
    a.workingHours.start !==
      b.workingHours.start ||
    a.workingHours.end !==
      b.workingHours.end
  );
}

function chooseDuplicate(
  a: NormalizedEmployee,
  b: NormalizedEmployee
): NormalizedEmployee {
  const score = (
    employee: NormalizedEmployee
  ) => {
    let points = 0;

    if (
      employee.compensationSource ===
      "annual_ctc"
    ) {
      points += 10;
    }

    if (employee.department) points++;
    if (employee.role) points++;
    if (employee.tenureMonths !== null) points++;

    if (
      employee.workingHours.start &&
      employee.workingHours.end
    ) {
      points++;
    }

    return points;
  };

  return score(b) > score(a)
    ? b
    : a;
}



const DEFAULT_DAILY_HOURS = 8;
const WORKING_DAYS_PER_MONTH = 22;
const MONTHS_PER_YEAR = 12;

const DEFAULT_ANNUAL_HOURS =
  DEFAULT_DAILY_HOURS *
  WORKING_DAYS_PER_MONTH *
  MONTHS_PER_YEAR; // 2112

export function normalizeEmployees(
  rawEmployees: RawEmployee[]
): EmployeeNormalizationResult {
  const normalized = rawEmployees.map(normalizeEmployee);

  const quality = {
    rawRecords: rawEmployees.length,
    uniqueEmployees: 0,

    duplicateRecords: 0,
    conflictingDuplicates: 0,

    missingCompensation: 0,
    missingDepartment: 0,
    missingWorkingHours: 0
  };

  const employeeMap = new Map<string, NormalizedEmployee>();

  for (const employee of normalized) {
    const existing = employeeMap.get(employee.employeeId);

    if (existing) {
      quality.duplicateRecords++;

      if (hasConflict(existing, employee)) {
        quality.conflictingDuplicates++;
      }

      /*
       * Duplicate strategy:
       *
       * Prefer the canonical/new HRMS schema:
       * employee_id + annual_ctc_inr
       *
       * The dataset provides no reliable updated_at field,
       * so this is a deterministic precedence rule,
       * NOT an assumption that this record is newer.
       */

      const selected = chooseDuplicate(existing, employee);

      if (!selected.flags.includes("DUPLICATE_HR_RECORD")) {
        selected.flags.push("DUPLICATE_HR_RECORD");
      }

      if (!selected.flags.includes("CONFLICTING_HR_RECORD")) {
        selected.flags.push("CONFLICTING_HR_RECORD");
      }

      employeeMap.set(
        employee.employeeId,
        selected
      );

      continue;
    }

    employeeMap.set(
      employee.employeeId,
      employee
    );
  }

  const employees = [...employeeMap.values()];

  for (const employee of employees) {
    if (employee.annualCompensationInr === null) {
      quality.missingCompensation++;
    }

    if (!employee.department) {
      quality.missingDepartment++;
    }

    if (
      !employee.workingHours.start ||
      !employee.workingHours.end
    ) {
      quality.missingWorkingHours++;
    }
  }

  quality.uniqueEmployees = employees.length;

  return {
    employees,
    quality
  };
}

function normalizeEmployee(
  raw: RawEmployee
): NormalizedEmployee {
  const employeeId =
    String(
      raw.employee_id ??
      raw.EmployeeID ??
      ""
    )
      .trim()
      .toUpperCase();

  const name =
    String(
      raw.name ??
      raw.Name ??
      employeeId
    ).trim();

  const department =
    normalizeNullableString(
      raw.department ??
      raw.Dept
    );

  const role =
    normalizeNullableString(
      raw.role ??
      raw.Role ??
      raw.meta?.role
    );

  const tenureMonths =
    toNullableNumber(
      raw.tenure_months ??
      raw.tenureMonths ??
      raw.meta?.tenure_months
    );

  const workingHours =
    normalizeWorkingHours(
      raw.working_hours ??
      raw.workingHours ??
      raw.meta?.working_hours
    );

  const compensation =
    normalizeCompensation(raw);

  const status =
    String(
      raw.status ??
      raw.Status ??
      "active"
    )
      .trim()
      .toLowerCase() === "terminated"
      ? "terminated"
      : "active";

  const terminatedOn =
    raw.terminated_on
      ? String(raw.terminated_on)
      : null;

  const flags: string[] = [];

  if (!department) {
    flags.push("MISSING_DEPARTMENT");
  }

  if (compensation.annual === null) {
    flags.push("MISSING_COMPENSATION");
  }

  if (
    !workingHours.start ||
    !workingHours.end
  ) {
    flags.push("MISSING_WORKING_HOURS");
  }

  return {
    employeeId,
    name,
    department,
    role,

    annualCompensationInr:
      compensation.annual,

    hourlyCostInr:
      compensation.hourly,

    compensationSource:
      compensation.source,

    tenureMonths,

    workingHours,

    status,
    terminatedOn,

    flags
  };
}