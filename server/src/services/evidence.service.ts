import type {
  EvidenceItem
} from "../types/assistant.types.js";

export function buildEvidence(
  context: any
): EvidenceItem[] {
  const evidence:
    EvidenceItem[] = [];

  let index = 1;

  const add = (
    label: string,
    value: string | number,
    description: string
  ) => {
    evidence.push({
      id: `E${index++}`,
      label,
      value,
      description
    });
  };

  const headline =
    context.headline;

  add(
    "Recoverable hours / month",

    headline
      .recoverableHoursMonthly,

    `Projected using ${headline.methodology.recoveryRate *
      100}% recovery over ${headline.methodology.observedCalendarDays} observed calendar days.`
  );

  add(
    "Recoverable cost / month",

    headline
      .recoverableCostMonthlyInr,

    `INR monthly labour-capacity estimate with ${headline.costCoveragePercent}% compensation coverage.`
  );

  add(
    "Repetitive share",

    `${headline.repetitiveShare}%`,

    `${headline.repetitiveHours} repetitive hours from ${headline.trackedHours} tracked hours.`
  );

  for (
    const opportunity
    of context
      .topAutomationOpportunities
  ) {
    add(
      `Automation opportunity: ${opportunity.taskCategory}`,

      opportunity.priorityScore,

      `${opportunity.repetitiveHours} repetitive hours, ${opportunity.repetitiveShare}% repetitive share, ${opportunity.employeeCount} employees, ₹${opportunity.repetitiveCostInr} repetitive labour cost.`
    );
  }

  for (
    const employee
    of context.employees
  ) {
    add(
      `Employee: ${employee.name}`,

      `${employee.repetitiveShare}% repetitive`,

      `${employee.employeeId}; ${employee.department}; ${employee.role ?? "role unavailable"}; ${employee.trackedHours} tracked hours; ${employee.repetitiveHours} repetitive hours; repetitive cost ${employee.repetitiveCostInr ?? "unknown"} INR.`
    );
  }

  for (
    const row
    of context
      .employeeTaskBreakdown
  ) {
    add(
      `${row.name} — ${row.taskCategory}`,

      `${row.hours} hours`,

      `${row.employeeId}; ${row.department}; ${row.hours} hours; ${row.repetitiveHours} repetitive hours; cost ${row.costInr ?? "unknown"} INR; ${row.activityCount} source activities.`
    );
  }

  for (
    const week
    of context.weeklyTrend
  ) {
    add(
      `${week.week} workforce trend`,

      `${week.repetitiveShare}%`,

      `Week starting ${week.startDate}; ${week.trackedHours} tracked hours; ${week.repetitiveHours} repetitive hours.`
    );
  }

  for (
    const employee
    of context.employeeWeeklyTrend
  ) {
    add(
      `${employee.name} week-over-week trend`,

      employee.latestChange ??
        "insufficient weeks",

      `Weekly repetitive shares: ${employee.weeks
        .map(
          (week: any) =>
            `W${week.week}=${week.repetitiveShare}%`
        )
        .join(", ")}. Latest change: ${employee.latestChange ?? "unavailable"} percentage points.`
    );
  }

  return evidence;
}