export interface RawActivity {
  employee_id?: string;
  department?: string;
  timestamp?: string;
  app_used?: string;
  task_category?: string;
  duration_minutes?: string;
  is_repetitive?: string;
}

export interface NormalizedActivity {
  employeeId: string | null;
  department: string;
  timestamp: Date;
  app: string;
  taskCategory: string;
  durationMinutes: number;
  isRepetitive: boolean | null;

  flags: string[];
}

export interface ActivityQualityReport {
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

export interface ActivityNormalizationResult {
  activities: NormalizedActivity[];
  quality: ActivityQualityReport;
}