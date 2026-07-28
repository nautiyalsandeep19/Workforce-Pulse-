import {
  ActivityNormalizationResult,
  NormalizedActivity,
  RawActivity
} from "../types/activity.types.js";

import {
  normalizeApp,
  normalizeTask
} from "./mappings.js";

const MAX_REASONABLE_DURATION = 12 * 60;

export function normalizeActivities(
  rows: RawActivity[]
): ActivityNormalizationResult {
  const activities: NormalizedActivity[] = [];

  const quality = {
    rawRows: rows.length,
    validRows: 0,
    droppedRows: 0,
    fixedRows: 0,
    flaggedRows: 0,
    duplicateRows: 0,

    invalidDurationRows: 0,
    outlierDurationRows: 0,
    unknownEmployeeRows: 0,
    unknownRepetitiveRows: 0
  };

  const seen = new Set<string>();

  for (const row of rows) {
    const flags: string[] = [];
    let fixed = false;

    // -----------------------
    // Employee
    // -----------------------

    const rawEmployeeId = row.employee_id?.trim();

    let employeeId: string | null = rawEmployeeId || null;

    if (
      !employeeId ||
      employeeId === "?" ||
      employeeId.toLowerCase() === "na"
    ) {
      employeeId = null;

      flags.push("UNKNOWN_EMPLOYEE");
      quality.unknownEmployeeRows++;
    }

    // -----------------------
    // Department
    // -----------------------

    const department =
      row.department?.trim() || "Unknown";

    // -----------------------
    // Timestamp
    // -----------------------

    const timestamp = parseTimestamp(row.timestamp);

    if (!timestamp) {
      quality.droppedRows++;
      continue;
    }

    // -----------------------
    // Duration
    // -----------------------

    const duration = parseDuration(row.duration_minutes);

    if (duration === null) {
      quality.invalidDurationRows++;
      quality.droppedRows++;
      continue;
    }

    if (duration > MAX_REASONABLE_DURATION) {
      flags.push("DURATION_OUTLIER");
      quality.outlierDurationRows++;
      quality.droppedRows++;
      continue;
    }

    // -----------------------
    // App
    // -----------------------

    const originalApp = row.app_used?.trim() ?? "";

    const app = normalizeApp(originalApp);

    if (app !== originalApp) {
      fixed = true;
    }

    if (app === "Unknown") {
      flags.push("UNKNOWN_APP");
    }

    // -----------------------
    // Task
    // -----------------------

    const originalTask =
      row.task_category?.trim() ?? "";

    const taskCategory =
      normalizeTask(originalTask);

    if (taskCategory !== originalTask) {
      fixed = true;
    }

    if (taskCategory === "Unknown") {
      flags.push("UNKNOWN_TASK");
    }

    // -----------------------
    // Repetitive
    // -----------------------

    const repetitive =
      parseBoolean(row.is_repetitive);

    if (repetitive === null) {
      flags.push("UNKNOWN_REPETITIVE");

      quality.unknownRepetitiveRows++;
    }

    // -----------------------
    // Deduplication
    // -----------------------

    const duplicateKey = [
      employeeId ?? "unknown",
      department,
      timestamp.toISOString(),
      app,
      taskCategory,
      duration,
      repetitive
    ].join("|");

    if (seen.has(duplicateKey)) {
      quality.duplicateRows++;
      quality.droppedRows++;

      continue;
    }

    seen.add(duplicateKey);

    // -----------------------
    // Build normalized row
    // -----------------------

    activities.push({
      employeeId,
      department,
      timestamp,
      app,
      taskCategory,
      durationMinutes: duration,
      isRepetitive: repetitive,
      flags
    });

    if (fixed) {
      quality.fixedRows++;
    }

    if (flags.length > 0) {
      quality.flaggedRows++;
    }
  }

  quality.validRows = activities.length;

  return {
    activities,
    quality
  };
}

// -------------------------
// Helpers
// -------------------------

function parseDuration(
  value?: string
): number | null {
  if (!value?.trim()) {
    return null;
  }

  const duration = Number(value.trim());

  if (
    !Number.isFinite(duration) ||
    duration <= 0
  ) {
    return null;
  }

  return duration;
}

function parseBoolean(
  value?: string
): boolean | null {
  if (!value) {
    return null;
  }

  const normalized =
    value.trim().toLowerCase();

  if (
    ["true", "1", "yes", "y"].includes(normalized)
  ) {
    return true;
  }

  if (
    ["false", "0", "no", "n"].includes(normalized)
  ) {
    return false;
  }

  return null;
}

function parseTimestamp(
  value?: string
): Date | null {
  if (!value?.trim()) {
    return null;
  }

  const raw = value.trim();

  // YYYY-MM-DD HH:mm:ss
  // YYYY-MM-DD HH:mm

  const isoLike =
    /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/;

  let match = raw.match(isoLike);

  if (match) {
    return createISTDate(
      Number(match[1]),
      Number(match[2]),
      Number(match[3]),
      Number(match[4]),
      Number(match[5]),
      Number(match[6] ?? 0)
    );
  }

  // DD/MM/YYYY HH:mm

  const slash =
    /^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})(?::(\d{2}))?$/;

  match = raw.match(slash);

  if (match) {
    return createISTDate(
      Number(match[3]),
      Number(match[2]),
      Number(match[1]),
      Number(match[4]),
      Number(match[5]),
      Number(match[6] ?? 0)
    );
  }

  return null;
}

function createISTDate(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number
): Date {
  const utc =
    Date.UTC(
      year,
      month - 1,
      day,
      hour,
      minute,
      second
    );

  // IST = UTC +05:30
  // Input represents IST, therefore subtract
  // 5h30m to obtain UTC Date.

  return new Date(
    utc - 5.5 * 60 * 60 * 1000
  );
}