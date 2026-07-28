import type {
  JoinedActivity
} from "../types/workforce.types.js";

import type {
  NormalizedEmployee
} from "../types/employee.types.js";

import type {
  EvidenceItem
} from "../types/assistant.types.js";

import {
  getAutomationRanking,
  getEmployeeAnalytics,
  getHeadlineMetrics,
  getTimeSinks,
  getWeeklyTrend
} from "./analytics.service.js";

function round(
  value: number,
  decimals = 2
) {
  const factor =
    10 ** decimals;

  return (
    Math.round(
      value * factor
    ) / factor
  );
}
function startOfISTDay(
  date: Date
): Date {
  const formatted =
    new Intl.DateTimeFormat(
      "en-CA",
      {
        timeZone:
          "Asia/Kolkata",

        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }
    ).format(date);

  const [
    year,
    month,
    day
  ] =
    formatted.split("-").map(Number);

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

export function buildAssistantContext(
  activities: JoinedActivity[],
  allActivities: JoinedActivity[],
  employees: NormalizedEmployee[]
) {
  const headline =
    getHeadlineMetrics(
      activities,
      allActivities
    );

  const automation =
    getAutomationRanking(
      activities
    );

  const employeeAnalytics =
    getEmployeeAnalytics(
      activities,
      employees
    );

  const timeByTask =
    getTimeSinks(
      activities,
      "task"
    );

  const timeByApp =
    getTimeSinks(
      activities,
      "app"
    );

  const timeByDepartment =
    getTimeSinks(
      activities,
      "department"
    );

  const weeklyTrend =
  getWeeklyTrend(
    activities
  );

const employeeTaskBreakdown =
  getEmployeeTaskBreakdown(
    activities
  );

const employeeWeeklyTrend =
  getEmployeeWeeklyTrend(
    activities
  );

  return {
  headline,

  topAutomationOpportunities:
    automation.slice(0, 10),

  employees:
    employeeAnalytics,

  employeeTaskBreakdown,

  timeSinks: {
  task:
    timeByTask.slice(0, 15),

  app:
    timeByApp.slice(0, 15),

  department:
    timeByDepartment
},

weeklyTrend,

employeeWeeklyTrend

};
}

export function getEmployeeTaskBreakdown(
  activities: JoinedActivity[]
) {
  const groups =
    new Map<
      string,
      {
        employeeId: string;
        name: string;
        department: string;
        taskCategory: string;

        minutes: number;
        repetitiveMinutes: number;

        costInr: number;
        hasCost: boolean;

        activityCount: number;
      }
    >();

  for (const activity of activities) {
    if (!activity.employeeId) {
      continue;
    }

    const key =
      `${activity.employeeId}::${activity.taskCategory}`;

    const existing =
      groups.get(key) ?? {
        employeeId:
          activity.employeeId,

        name:
          activity.employee?.name ??
          activity.employeeId,

        department:
          activity.employee?.department ??
          activity.department,

        taskCategory:
          activity.taskCategory,

        minutes: 0,
        repetitiveMinutes: 0,

        costInr: 0,
        hasCost: false,

        activityCount: 0
      };

    existing.minutes +=
      activity.durationMinutes;

    if (
      activity.isRepetitive === true
    ) {
      existing.repetitiveMinutes +=
        activity.durationMinutes;
    }

    if (
      activity.labourCostInr !== null
    ) {
      existing.costInr +=
        activity.labourCostInr;

      existing.hasCost = true;
    }

    existing.activityCount++;

    groups.set(
      key,
      existing
    );
  }

  return [...groups.values()]
    .map(item => ({
      employeeId:
        item.employeeId,

      name:
        item.name,

      department:
        item.department,

      taskCategory:
        item.taskCategory,

      hours:
        round(
          item.minutes / 60
        ),

      repetitiveHours:
        round(
          item.repetitiveMinutes /
            60
        ),

      costInr:
        item.hasCost
          ? round(item.costInr)
          : null,

      activityCount:
        item.activityCount
    }))
    .sort(
      (a, b) =>
        b.hours - a.hours
    );
}



export function getEmployeeWeeklyTrend(
  activities: JoinedActivity[]
) {
  if (activities.length === 0) {
    return [];
  }

  const sorted =
    [...activities].sort(
      (a, b) =>
        a.timestamp.getTime() -
        b.timestamp.getTime()
    );

  const datasetStart =
    startOfISTDay(
      sorted[0].timestamp
    );

  const employeeWeeks =
    new Map<
      string,
      Map<
        number,
        JoinedActivity[]
      >
    >();

  for (const activity of sorted) {
    if (!activity.employeeId) {
      continue;
    }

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

    const weeks =
      employeeWeeks.get(
        activity.employeeId
      ) ?? new Map();

    const rows =
      weeks.get(weekIndex) ?? [];

    rows.push(activity);

    weeks.set(
      weekIndex,
      rows
    );

    employeeWeeks.set(
      activity.employeeId,
      weeks
    );
  }

  return [
    ...employeeWeeks.entries()
  ].map(
    ([employeeId, weeks]) => {
      const weekValues =
        [...weeks.entries()]
          .sort(
            ([a], [b]) =>
              a - b
          )
          .map(
            ([weekIndex, rows]) => {
              const total =
                rows.reduce(
                  (
                    sum,
                    row
                  ) =>
                    sum +
                    row.durationMinutes,
                  0
                );

              const repetitive =
                rows
                  .filter(
                    row =>
                      row.isRepetitive ===
                      true
                  )
                  .reduce(
                    (
                      sum,
                      row
                    ) =>
                      sum +
                      row.durationMinutes,
                    0
                  );

              return {
                week:
                  weekIndex + 1,

                repetitiveShare:
                  total
                    ? round(
                        repetitive /
                          total *
                          100
                      )
                    : 0
              };
            }
          );

      const last =
        weekValues[
          weekValues.length - 1
        ];

      const previous =
        weekValues[
          weekValues.length - 2
        ];

      return {
        employeeId,

        name:
          sorted.find(
            row =>
              row.employeeId ===
              employeeId
          )?.employee?.name ??
          employeeId,

        weeks:
          weekValues,

        latestChange:
          last && previous
            ? round(
                last.repetitiveShare -
                  previous.repetitiveShare
              )
            : null
      };
    }
  );
}