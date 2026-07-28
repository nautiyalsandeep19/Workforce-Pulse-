import {
  useEffect,
  useMemo,
  useState
} from "react";

import {
  Clock3,
  IndianRupee,
  RefreshCw,
  Repeat2
} from "lucide-react";

import {
  getDashboardData
} from "../services/dashboard.service";

import type {
  DashboardData,
  DashboardFilters as Filters
} from "../types/dashboard.types";
import {
  MethodologyDrawer
} from "../components/dashboard/MethodologyDrawer";

import {
  DashboardHeader
} from "../components/dashboard/DashboardHeader";

import {
  DashboardFilters
} from "../components/dashboard/DashboardFilters";

import {
  MetricCard
} from "../components/dashboard/MetricCard";

import {
  AutomationTable
} from "../components/dashboard/AutomationTable";

import {
  TimeSinksChart
} from "../components/dashboard/TimeSinksChart";

import {
  WeeklyTrendChart
} from "../components/dashboard/WeeklyTrendChart";

import {
  DataQualityCard
} from "../components/dashboard/DataQualityCard";

import {
  EmployeeTable
} from "../components/dashboard/EmployeeTable";

import {
  EmployeeDrawer
} from "../components/dashboard/EmployeeDrawer";

import {
  AnomalyCallout
} from "../components/dashboard/AnomalyCallout";

import type {
  EmployeeAnalytics
} from "../types/dashboard.types";

import {
  WorkforceAssistant
} from "../components/assistant/WorkforceAssistant";

export default function Dashboard() {
  const [data, setData] =
    useState<DashboardData | null>(
      null
    );

    const [
  selectedEmployee,
  setSelectedEmployee
] =
  useState<EmployeeAnalytics | null>(
    null
  );

  const [
  methodologyOpen,
  setMethodologyOpen
] =
  useState(false);

  const [filters, setFilters] =
    useState<Filters>({});

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError(null);

        const result =
          await getDashboardData(
            filters
          );

        setData(result);
      } catch (error) {
        console.error(error);

        setError(
          "Unable to load workforce analytics."
        );
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [
    filters.department,
    filters.taskCategory
  ]);

  

  const departments =
    useMemo(() => {
      if (!data) return [];

      return data.timeSinks.department
        .map(item => item.name)
        .sort();
    }, [data]);

  const tasks =
    useMemo(() => {
      if (!data) return [];

      return data.timeSinks.task
        .map(item => item.name)
        .sort();
    }, [data]);

  if (
    loading &&
    !data
  ) {
    return (
      <PageMessage
        icon={RefreshCw}
        message="Loading workforce analytics..."
      />
    );
  }

  if (
    error &&
    !data
  ) {
    return (
      <PageMessage
        message={error}
      />
    );
  }

  if (!data) {
    return null;
  }

  const {
    headline
  } = data;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-[1500px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
       <DashboardHeader
  onMethodologyClick={() =>
    setMethodologyOpen(true)
  }
/>
<MethodologyDrawer
  headline={headline}
  open={methodologyOpen}
  onClose={() =>
    setMethodologyOpen(false)
  }
/>

        <DashboardFilters
          filters={filters}
          departments={
            departments
          }
          tasks={tasks}
          onChange={setFilters}
        />

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            title="Tracked hours"
            value={`${headline.trackedHours.toFixed(
              1
            )}h`}
            description={`${headline.activityCount} cleaned activity records`}
            icon={Clock3}
          />

          <MetricCard
            title="Repetitive work"
            value={`${headline.repetitiveShare.toFixed(
              1
            )}%`}
            description={`${headline.repetitiveHours.toFixed(
              1
            )} hours marked repetitive`}
            icon={Repeat2}
          />

          <MetricCard
  title="Recoverable hours / month"
  value={`${headline.recoverableHoursMonthly.toFixed(
    1
  )}h`}
  description="Projected monthly automation opportunity"
  icon={Clock3}
/>

          <MetricCard
  title="Recoverable cost / month"
  value={formatINR(
    headline.recoverableCostMonthlyInr
  )}
  description={`${headline.costCoveragePercent.toFixed(
    1
  )}% of repetitive time has compensation coverage`}
  icon={IndianRupee}
/>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <AutomationTable
            data={data.automation}
            onTaskClick={task =>
              setFilters(
                current => ({
                  ...current,
                  taskCategory:
                    task
                })
              )
            }
          />

          <WeeklyTrendChart
            data={
              data.weeklyTrend
            }
          />
        </section>

        <TimeSinksChart
          data={data.timeSinks}
          onDepartmentClick={
            department =>
              setFilters(
                current => ({
                  ...current,
                  department
                })
              )
          }
          onTaskClick={task =>
            setFilters(
              current => ({
                ...current,
                taskCategory:
                  task
              })
            )
          }
        />

        <AnomalyCallout
  anomalies={data.anomalies}
/>

<EmployeeTable
  employees={data.employees}
  onEmployeeClick={
    setSelectedEmployee
  }
/>

<WorkforceAssistant
  filters={filters}
/>

<DataQualityCard
  data={data.dataQuality}
/>

<EmployeeDrawer
  employee={selectedEmployee}
  onClose={() =>
    setSelectedEmployee(null)
  }
/>

        <DataQualityCard
          data={
            data.dataQuality
          }
        />
      </div>
    </main>
  );
}

function formatINR(
  value: number
): string {
  return new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }
  ).format(value);
}

function PageMessage({
  message,
  icon: Icon
}: {
  message: string;
  icon?: React.ElementType;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="text-center">
        {Icon && (
          <Icon
            className="mx-auto mb-3 animate-spin text-slate-500"
            size={24}
          />
        )}

        <p className="text-sm text-slate-600">
          {message}
        </p>
      </div>
    </main>
  );
}