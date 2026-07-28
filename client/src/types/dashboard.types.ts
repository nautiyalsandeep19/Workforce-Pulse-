export interface DashboardFilters {
  department?: string;
  taskCategory?: string;
}

export interface HeadlineMetrics {
  trackedHours: number;

  repetitiveHours: number;
  repetitiveShare: number;

  repetitiveCostInr: number;

  recoverableHours: number;
  recoverableCostInr: number;

  recoverableHoursMonthly: number;
  recoverableCostMonthlyInr: number;

  costCoveragePercent: number;

  activityCount: number;

  methodology: {
    recoveryRate: number;

    observationStart: string | null;
    observationEnd: string | null;

    observedCalendarDays: number;

    averageMonthDays: number;
    monthlyProjectionFactor: number;

    repetitiveMinutes: number;
    costEligibleRepetitiveMinutes: number;

    costCoveragePercent: number;
  };
}

export interface AutomationOpportunity {
  taskCategory: string;

  hours: number;
  repetitiveHours: number;
  repetitiveShare: number;

  employeeCount: number;
  employeeCoverage: number;

  repetitiveCostInr: number;

  volumeScore: number;
  repetitivenessScore: number;
  coverageScore: number;
  costScore: number;

  priorityScore: number;
}

export interface TimeSink {
  name: string;

  minutes: number;
  hours: number;

  repetitiveMinutes: number;
  repetitiveHours: number;

  repetitiveShare: number;

  labourCostInr: number;

  employeeCount: number;
  activityCount: number;
}

export interface WeeklyTrend {
  week: string;
  startDate: string;

  trackedHours: number;
  repetitiveHours: number;
  repetitiveShare: number;
}

export interface ActivityQuality {
  rawRows: number;
  validRows: number;
  droppedRows: number;
  fixedRows: number;
  flaggedRows: number;
  duplicateRows: number;

  invalidDurationRows: number;
  outlierDurationRows: number;
  unknownEmployeeRows: number;
  unknownRepetitiveRows: number;
}

export interface EmployeeQuality {
  rawRecords: number;
  uniqueEmployees: number;
  duplicateRecords: number;
  conflictingDuplicates: number;
  missingCompensation: number;
  missingDepartment: number;
  missingWorkingHours: number;
}

export interface JoinQuality {
  totalActivities: number;
  matchedActivities: number;
  missingMetadataActivities: number;
  unknownEmployeeActivities: number;

  employeesWithActivity: number;

  employeesWithoutMetadata: string[];
  metadataWithoutActivity: string[];

  postTerminationActivities: number;
}

export interface DashboardData {
  filters: {
    department: string | null;
    taskCategory: string | null;
  };

  headline: HeadlineMetrics;

  automation: AutomationOpportunity[];

  timeSinks: {
    task: TimeSink[];
    app: TimeSink[];
    department: TimeSink[];
  };

  weeklyTrend: WeeklyTrend[];

  dataQuality: {
    activity: ActivityQuality;
    employees: EmployeeQuality;
    join: JoinQuality;
  };
  employees: EmployeeAnalytics[];

anomalies: Anomaly[];
}

export interface EmployeeAnalytics {
  employeeId: string;
  name: string;
  department: string;
  role: string | null;

  trackedHours: number;
  repetitiveHours: number;
  repetitiveShare: number;

  labourCostInr: number | null;
  repetitiveCostInr: number | null;

  activityCount: number;

  topRepetitiveTasks: {
    taskCategory: string;
    hours: number;
  }[];

  peerComparison: {
    role: string | null;
    peerCount: number;

    employeeRepetitiveShare:
      number;

    peerAverageRepetitiveShare:
      number | null;

    differencePercentagePoints:
      number | null;
  };
}

export interface Anomaly {
  id: string;

  type:
    | "employee"
    | "department"
    | "task"
    | "data_quality";

  severity:
    | "high"
    | "medium"
    | "low";

  title: string;
  description: string;

  metric: string;
  value: number | string;

  reason: string;
}