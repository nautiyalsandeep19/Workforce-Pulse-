import type {
  AnalyticsFilters,
  AutomationOpportunity,
  HeadlineMetrics,
  TimeSink,
  WeeklyTrend,
  EmployeeAnalytics,
  Anomaly
} from "../types/analytics.types.js";

import type {
  JoinedActivity
} from "../types/workforce.types.js";


import type {
  NormalizedEmployee
} from "../types/employee.types.js";

function sum(
  values: number[]
): number {
  return values.reduce(
    (total, value) =>
      total + value,
    0
  );
}

function percentage(
  value: number,
  total: number
): number {
  if (total === 0) {
    return 0;
  }

  return (
    value / total
  ) * 100;
}

function normalizeScore(
  value: number,
  max: number
): number {
  if (max <= 0) {
    return 0;
  }

  return clamp(
    (value / max) * 100,
    0,
    100
  );
}

function clamp(
  value: number,
  min: number,
  max: number
): number {
  return Math.min(
    Math.max(value, min),
    max
  );
}

function round(
  value: number,
  decimals = 2
): number {
  const factor =
    10 ** decimals;

  return (
    Math.round(
      value * factor
    ) / factor
  );
}

function normalize(
  value: string
): string {
  return value
    .trim()
    .toLowerCase();
}

function startOfDay(
  date: Date
): Date {
  const parts =
    new Intl.DateTimeFormat(
      "en-CA",
      {
        timeZone:
          "Asia/Kolkata",

        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }
    ).formatToParts(date);

  const year = Number(
    parts.find(
      part =>
        part.type === "year"
    )?.value
  );

  const month = Number(
    parts.find(
      part =>
        part.type === "month"
    )?.value
  );

  const day = Number(
    parts.find(
      part =>
        part.type === "day"
    )?.value
  );

  return new Date(
    Date.UTC(
      year,
      month - 1,
      day
    ) -
      5.5 *
        60 *
        60 *
        1000
  );
}

function formatDateIST(
  date: Date
): string {
  return new Intl.DateTimeFormat(
    "en-CA",
    {
      timeZone:
        "Asia/Kolkata",

      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }
  ).format(date);
}

function getISTDateParts(
  date: Date
): {
  year: number;
  month: number;
  day: number;
} {
  const parts =
    new Intl.DateTimeFormat(
      "en-CA",
      {
        timeZone:
          "Asia/Kolkata",

        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }
    ).formatToParts(date);

  return {
    year:
      Number(
        parts.find(
          part =>
            part.type === "year"
        )?.value
      ),

    month:
      Number(
        parts.find(
          part =>
            part.type === "month"
        )?.value
      ),

    day:
      Number(
        parts.find(
          part =>
            part.type === "day"
        )?.value
      )
  };
}

function getObservationWindow(
  activities: JoinedActivity[]
): {
  start: string | null;
  end: string | null;
  observedCalendarDays: number;
} {
  if (activities.length === 0) {
    return {
      start: null,
      end: null,
      observedCalendarDays: 0
    };
  }

  const timestamps =
    activities
      .map(
        activity =>
          activity.timestamp
      )
      .sort(
        (a, b) =>
          a.getTime() -
          b.getTime()
      );

  const start =
    timestamps[0];

  const end =
    timestamps[
      timestamps.length - 1
    ];

  /*
   * Compare IST calendar dates rather
   * than raw elapsed hours.
   */

  const startDate =
    getISTDateParts(start);

  const endDate =
    getISTDateParts(end);

  const startUtc =
    Date.UTC(
      startDate.year,
      startDate.month - 1,
      startDate.day
    );

  const endUtc =
    Date.UTC(
      endDate.year,
      endDate.month - 1,
      endDate.day
    );

  const differenceDays =
    Math.floor(
      (
        endUtc -
        startUtc
      ) /
        (
          24 *
          60 *
          60 *
          1000
        )
    );



  const observedCalendarDays =
    differenceDays + 1;

  return {
    start:
      formatDateIST(start),

    end:
      formatDateIST(end),

    observedCalendarDays
  };
}


export function filterActivities(
  activities: JoinedActivity[],
  filters: AnalyticsFilters = {}
): JoinedActivity[] {
  return activities.filter(activity => {
    if (
      filters.department &&
      normalize(activity.department) !==
        normalize(filters.department)
    ) {
      return false;
    }

    if (
      filters.taskCategory &&
      normalize(activity.taskCategory) !==
        normalize(filters.taskCategory)
    ) {
      return false;
    }

    return true;
  });
}

export function getHeadlineMetrics(
  activities: JoinedActivity[],
  observationActivities: JoinedActivity[] = activities
): HeadlineMetrics {
  const totalMinutes = sum(
    activities.map(
      activity =>
        activity.durationMinutes
    )
  );

  const repetitiveActivities =
    activities.filter(
      activity =>
        activity.isRepetitive === true
    );

  const repetitiveMinutes = sum(
    repetitiveActivities.map(
      activity =>
        activity.durationMinutes
    )
  );

  const repetitiveCostInr = sum(
    repetitiveActivities
      .map(
        activity =>
          activity.labourCostInr
      )
      .filter(
        (value): value is number =>
          value !== null
      )
  );

  const costEligibleRepetitiveMinutes =
    sum(
      repetitiveActivities
        .filter(
          activity =>
            activity.labourCostInr !== null
        )
        .map(
          activity =>
            activity.durationMinutes
        )
    );

  const repetitiveShare =
    percentage(
      repetitiveMinutes,
      totalMinutes
    );

  const costCoveragePercent =
    percentage(
      costEligibleRepetitiveMinutes,
      repetitiveMinutes
    );

  // Observed-period opportunity

  const recoverableMinutes =
    repetitiveMinutes *
    AUTOMATION_RECOVERY_RATE;

  const recoverableCostInr =
    repetitiveCostInr *
    AUTOMATION_RECOVERY_RATE;

  // Observation window
const observation =
  getObservationWindow(
    observationActivities
  );

  const monthlyProjectionFactor =
    observation.observedCalendarDays > 0
      ? AVERAGE_MONTH_DAYS /
        observation.observedCalendarDays
      : 0;

  // Monthly projection

  const recoverableHoursMonthly =
    (
      recoverableMinutes /
      60
    ) *
    monthlyProjectionFactor;

  const recoverableCostMonthlyInr =
    recoverableCostInr *
    monthlyProjectionFactor;

  return {
    trackedHours:
      round(
        totalMinutes / 60
      ),

    repetitiveHours:
      round(
        repetitiveMinutes / 60
      ),

    repetitiveShare:
      round(
        repetitiveShare
      ),

    repetitiveCostInr:
      round(
        repetitiveCostInr
      ),

    // observed period

    recoverableHours:
      round(
        recoverableMinutes / 60
      ),

    recoverableCostInr:
      round(
        recoverableCostInr
      ),

    // monthly projection

    recoverableHoursMonthly:
      round(
        recoverableHoursMonthly
      ),

    recoverableCostMonthlyInr:
      round(
        recoverableCostMonthlyInr
      ),

    costCoveragePercent:
      round(
        costCoveragePercent
      ),

    activityCount:
      activities.length,

    methodology: {
      recoveryRate:
        AUTOMATION_RECOVERY_RATE,

      observationStart:
        observation.start,

      observationEnd:
        observation.end,

      observedCalendarDays:
        observation.observedCalendarDays,

      averageMonthDays:
        AVERAGE_MONTH_DAYS,

      monthlyProjectionFactor:
        round(
          monthlyProjectionFactor,
          4
        ),

      repetitiveMinutes:
        round(
          repetitiveMinutes
        ),

      costEligibleRepetitiveMinutes:
        round(
          costEligibleRepetitiveMinutes
        ),

      costCoveragePercent:
        round(
          costCoveragePercent
        )
    }
  };
}

export function getTimeSinks(
  activities: JoinedActivity[],
  groupBy: "task" | "app" | "department"
): TimeSink[] {
  const groups = new Map<
    string,
    JoinedActivity[]
  >();

  for (const activity of activities) {
    const key =
      groupBy === "task"
        ? activity.taskCategory
        : groupBy === "app"
          ? activity.app
          : activity.department;

    const existing =
      groups.get(key) ?? [];

    existing.push(activity);

    groups.set(key, existing);
  }

  const result: TimeSink[] = [];

  for (const [name, rows] of groups) {
    const minutes = sum(
      rows.map(
        row => row.durationMinutes
      )
    );

    const repetitiveRows =
      rows.filter(
        row =>
          row.isRepetitive === true
      );

    const repetitiveMinutes = sum(
      repetitiveRows.map(
        row => row.durationMinutes
      )
    );

    const labourCostInr = sum(
      rows
        .map(row => row.labourCostInr)
        .filter(
          (value): value is number =>
            value !== null
        )
    );

    const employees =
      new Set(
        rows
          .map(row => row.employeeId)
          .filter(
            (id): id is string =>
              id !== null
          )
      );

    result.push({
      name,

      minutes:
        round(minutes),

      hours:
        round(minutes / 60),

      repetitiveMinutes:
        round(repetitiveMinutes),

      repetitiveHours:
        round(
          repetitiveMinutes / 60
        ),

      repetitiveShare:
        round(
          percentage(
            repetitiveMinutes,
            minutes
          )
        ),

      labourCostInr:
        round(labourCostInr),

      employeeCount:
        employees.size,

      activityCount:
        rows.length
    });
  }

  return result.sort(
    (a, b) =>
      b.minutes - a.minutes
  );
}

export function getAutomationRanking(
  activities: JoinedActivity[]
): AutomationOpportunity[] {
  const taskGroups = new Map<
    string,
    JoinedActivity[]
  >();

  for (const activity of activities) {
    const key =
      activity.taskCategory;

    const existing =
      taskGroups.get(key) ?? [];

    existing.push(activity);

    taskGroups.set(
      key,
      existing
    );
  }

  const allEmployees =
    new Set(
      activities
        .map(
          activity =>
            activity.employeeId
        )
        .filter(
          (id): id is string =>
            id !== null
        )
    );

  const raw = [
    ...taskGroups.entries()
  ].map(
    ([taskCategory, rows]) => {
      const minutes = sum(
        rows.map(
          row =>
            row.durationMinutes
        )
      );

      const repetitiveRows =
        rows.filter(
          row =>
            row.isRepetitive === true
        );

      const repetitiveMinutes = sum(
        repetitiveRows.map(
          row =>
            row.durationMinutes
        )
      );

      const repetitiveCostInr = sum(
        repetitiveRows
          .map(
            row =>
              row.labourCostInr
          )
          .filter(
            (value): value is number =>
              value !== null
          )
      );

      const employees =
        new Set(
          rows
            .map(
              row =>
                row.employeeId
            )
            .filter(
              (id): id is string =>
                id !== null
            )
        );

      return {
        taskCategory,

        hours:
          minutes / 60,

        repetitiveHours:
          repetitiveMinutes / 60,

        repetitiveShare:
          percentage(
            repetitiveMinutes,
            minutes
          ),

        employeeCount:
          employees.size,

        employeeCoverage:
          percentage(
            employees.size,
            allEmployees.size
          ),

        repetitiveCostInr
      };
    }
  );

  const maxHours =
    Math.max(
      ...raw.map(
        item =>
          item.repetitiveHours
      ),
      1
    );

  const maxCost =
    Math.max(
      ...raw.map(
        item =>
          item.repetitiveCostInr
      ),
      1
    );

  return raw
    .map(item => {
      

      const volumeScore =
        normalizeScore(
          item.repetitiveHours,
          maxHours
        );

      const repetitivenessScore =
        clamp(
          item.repetitiveShare,
          0,
          100
        );

      const coverageScore =
        clamp(
          item.employeeCoverage,
          0,
          100
        );

      const costScore =
        normalizeScore(
          item.repetitiveCostInr,
          maxCost
        );

      const priorityScore =
        volumeScore * 0.3 +
        repetitivenessScore * 0.3 +
        coverageScore * 0.2 +
        costScore * 0.2;

      return {
        ...item,

        hours:
          round(item.hours),

        repetitiveHours:
          round(
            item.repetitiveHours
          ),

        repetitiveShare:
          round(
            item.repetitiveShare
          ),

        employeeCoverage:
          round(
            item.employeeCoverage
          ),

        repetitiveCostInr:
          round(
            item.repetitiveCostInr
          ),

        volumeScore:
          round(volumeScore),

        repetitivenessScore:
          round(
            repetitivenessScore
          ),

        coverageScore:
          round(coverageScore),

        costScore:
          round(costScore),

        priorityScore:
          round(priorityScore)
      };
    })
    .filter(
      item =>
        item.repetitiveHours > 0
    )
    .sort(
      (a, b) =>
        b.priorityScore -
        a.priorityScore
    );
}

export function getWeeklyTrend(
  activities: JoinedActivity[]
): WeeklyTrend[] {
  if (activities.length === 0) {
    return [];
  }

  const sorted = [
    ...activities
  ].sort(
    (a, b) =>
      a.timestamp.getTime() -
      b.timestamp.getTime()
  );

  const datasetStart =
    startOfDay(sorted[0].timestamp);

  const groups = new Map<
    number,
    JoinedActivity[]
  >();

  for (const activity of sorted) {
    const diff =
      activity.timestamp.getTime() -
      datasetStart.getTime();

    const weekIndex =
      Math.floor(
        diff /
          (
            7 *
            24 *
            60 *
            60 *
            1000
          )
      );

    const existing =
      groups.get(weekIndex) ?? [];

    existing.push(activity);

    groups.set(
      weekIndex,
      existing
    );
  }

  return [...groups.entries()]
    .sort(
      ([a], [b]) => a - b
    )
    .map(
      ([weekIndex, rows]) => {
        const totalMinutes = sum(
          rows.map(
            row =>
              row.durationMinutes
          )
        );

        const repetitiveMinutes =
          sum(
            rows
              .filter(
                row =>
                  row.isRepetitive ===
                  true
              )
              .map(
                row =>
                  row.durationMinutes
              )
          );

        const weekStart =
          new Date(
            datasetStart.getTime() +
              weekIndex *
                7 *
                24 *
                60 *
                60 *
                1000
          );

        return {
          week:
            `Week ${weekIndex + 1}`,

          startDate:
            formatDateIST(
              weekStart
            ),

          trackedHours:
            round(
              totalMinutes / 60
            ),

          repetitiveHours:
            round(
              repetitiveMinutes / 60
            ),

          repetitiveShare:
            round(
              percentage(
                repetitiveMinutes,
                totalMinutes
              )
            )
        };
      }
    );
}



export function getEmployeeAnalytics(
  activities: JoinedActivity[],
  employees: NormalizedEmployee[]
): EmployeeAnalytics[] {
  const activityByEmployee =
    new Map<string, JoinedActivity[]>();

  for (const activity of activities) {
    if (!activity.employeeId) {
      continue;
    }

    const rows =
      activityByEmployee.get(
        activity.employeeId
      ) ?? [];

    rows.push(activity);

    activityByEmployee.set(
      activity.employeeId,
      rows
    );
  }

  const result: EmployeeAnalytics[] = [];

  for (const [
    employeeId,
    rows
  ] of activityByEmployee) {
    const employee =
      employees.find(
        item =>
          item.employeeId ===
          employeeId
      );

    

    const totalMinutes =
      sum(
        rows.map(
          row =>
            row.durationMinutes
        )
      );

    const repetitiveRows =
      rows.filter(
        row =>
          row.isRepetitive === true
      );

    const repetitiveMinutes =
      sum(
        repetitiveRows.map(
          row =>
            row.durationMinutes
        )
      );

    const costs =
      rows
        .map(
          row =>
            row.labourCostInr
        )
        .filter(
          (cost): cost is number =>
            cost !== null
        );

    const repetitiveCosts =
      repetitiveRows
        .map(
          row =>
            row.labourCostInr
        )
        .filter(
          (cost): cost is number =>
            cost !== null
        );

    const topTasks =
      getEmployeeTopTasks(
        repetitiveRows
      );

    result.push({
      employeeId,

      name:
        employee?.name ??
        employeeId,

      department:
        employee?.department ??
        rows[0]?.department ??
        "Unknown",

      role:
        employee?.role ??
        null,

      trackedHours:
        round(
          totalMinutes / 60
        ),

      repetitiveHours:
        round(
          repetitiveMinutes / 60
        ),

      repetitiveShare:
        round(
          percentage(
            repetitiveMinutes,
            totalMinutes
          )
        ),

      labourCostInr:
        costs.length
          ? round(sum(costs))
          : null,

      repetitiveCostInr:
        repetitiveCosts.length
          ? round(
              sum(
                repetitiveCosts
              )
            )
          : null,

      activityCount:
        rows.length,

      topRepetitiveTasks:
        topTasks,

      peerComparison: {
        role:
          employee?.role ??
          null,

        peerCount: 0,

        employeeRepetitiveShare:
          round(
            percentage(
              repetitiveMinutes,
              totalMinutes
            )
          ),

        peerAverageRepetitiveShare:
          null,

        differencePercentagePoints:
          null
      }
    });
  }

  applyPeerComparisons(result);

  return result.sort(
    (a, b) =>
      b.repetitiveHours -
      a.repetitiveHours
  );
}

function getEmployeeTopTasks(
  rows: JoinedActivity[]
): {
  taskCategory: string;
  hours: number;
}[] {
  const groups =
    new Map<string, number>();

  for (const row of rows) {
    groups.set(
      row.taskCategory,

      (
        groups.get(
          row.taskCategory
        ) ?? 0
      ) + row.durationMinutes
    );
  }

  return [...groups.entries()]
    .map(
      ([
        taskCategory,
        minutes
      ]) => ({
        taskCategory,

        hours:
          round(minutes / 60)
      })
    )
    .sort(
      (a, b) =>
        b.hours - a.hours
    )
    .slice(0, 5);
}

function applyPeerComparisons(
  employees: EmployeeAnalytics[]
) {
  for (const employee of employees) {
    if (!employee.role) {
      continue;
    }

    const peers =
      employees.filter(
        other =>
          other.role ===
            employee.role &&
          other.employeeId !==
            employee.employeeId
      );

    employee.peerComparison.peerCount =
      peers.length;

    if (peers.length === 0) {
      continue;
    }

    const peerAverage =
      sum(
        peers.map(
          peer =>
            peer.repetitiveShare
        )
      ) / peers.length;

    employee.peerComparison
      .peerAverageRepetitiveShare =
      round(peerAverage);

    employee.peerComparison
      .differencePercentagePoints =
      round(
        employee.repetitiveShare -
          peerAverage
      );
  }
}

export function getAnomalies(
  activities: JoinedActivity[],
  employees: NormalizedEmployee[]
): Anomaly[] {
  const employeeAnalytics =
    getEmployeeAnalytics(
      activities,
      employees
    );

  if (
    employeeAnalytics.length === 0
  ) {
    return [];
  }

  const anomalies: Anomaly[] = [];

  const workforceAverage =
    sum(
      employeeAnalytics.map(
        employee =>
          employee.repetitiveShare
      )
    ) /
    employeeAnalytics.length;

  const variance =
    sum(
      employeeAnalytics.map(
        employee =>
          Math.pow(
            employee.repetitiveShare -
              workforceAverage,
            2
          )
      )
    ) /
    employeeAnalytics.length;

  const standardDeviation =
    Math.sqrt(variance);

  /*
   * Flag employees at least
   * 1 standard deviation above
   * workforce average.
   */

  for (
    const employee
    of employeeAnalytics
  ) {
    const threshold =
      workforceAverage +
      standardDeviation;

    if (
      employee.repetitiveShare >
        threshold &&
      employee.trackedHours > 0
    ) {
      anomalies.push({
        id:
          `employee-repetitive-${employee.employeeId}`,

        type: "employee",

        severity:
          employee.repetitiveShare >
          workforceAverage +
            standardDeviation * 1.5
            ? "high"
            : "medium",

        title:
          `${employee.name} has unusually high repetitive work`,

        description:
          `${employee.repetitiveShare.toFixed(
            1
          )}% of tracked time is repetitive versus a workforce average of ${workforceAverage.toFixed(
            1
          )}%.`,

        metric:
          "Repetitive work share",

        value:
          `${employee.repetitiveShare.toFixed(
            1
          )}%`,

        reason:
          `Flagged because repetitive share is more than one standard deviation above the employee average (${round(
            workforceAverage
          )}% ± ${round(
            standardDeviation
          )} pp).`
      });
    }
  }

  return anomalies.sort(
    (a, b) => {
      const score = {
        high: 3,
        medium: 2,
        low: 1
      };

      return (
        score[b.severity] -
        score[a.severity]
      );
    }
  );
}

const AUTOMATION_RECOVERY_RATE = 0.6;
const AVERAGE_MONTH_DAYS = 30.44;