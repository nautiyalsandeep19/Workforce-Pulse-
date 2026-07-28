import fs from "node:fs";
import path from "node:path";

import { parse } from "csv-parse/sync";

import { RawActivity } from "../types/activity.types.js";
import { normalizeActivities } from "../normalizers/activity.normalizer.js";
import { normalizeEmployees } from "../normalizers/employee.normalizer.js";

import { joinWorkforceData } from "../join/workforce.join.js";

export function loadActivities() {
  const filePath = path.join(
    process.cwd(),
    "src",
    "data",
    "activity_logs.csv"
  );

  console.log("CSV PATH:", filePath);
  console.log(
    "CSV EXISTS:",
    fs.existsSync(filePath)
  );

  const csv = fs.readFileSync(
    filePath,
    "utf-8"
  );

  console.log(
    "CSV LENGTH:",
    csv.length
  );

  console.log(
    "CSV FIRST 300 CHARS:",
    csv.slice(0, 300)
  );

  const rows = parse(csv, {
    columns: true,
    skip_empty_lines: true,
    trim: true
  }) as RawActivity[];

  console.log(
    "PARSED ROW COUNT:",
    rows.length
  );

  console.log(
    "FIRST PARSED ROW:",
    rows[0]
  );

  return normalizeActivities(rows);
}

export function loadEmployees() {
  const filePath = path.join(
    process.cwd(),
    "src",
    "data",
    "employees.json"
  );

  const content = fs.readFileSync(
    filePath,
    "utf-8"
  );

  const json = JSON.parse(content);
  const rawEmployees =
    json.data?.employees ??
    json.employees ??
    [];

  return normalizeEmployees(rawEmployees);
}

export function loadWorkforceDataset() {
  const activityResult =
    loadActivities();

  const employeeResult =
    loadEmployees();

  const joined =
    joinWorkforceData(
      activityResult.activities,
      employeeResult.employees
    );

  return {
    ...joined,

    dataQuality: {
      activity:
        activityResult.quality,

      employees:
        employeeResult.quality,

      join:
        joined.quality
    }
  };
}