import {
  useState
} from "react";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import type {
  DashboardData
} from "../../types/dashboard.types";

interface Props {
  data: DashboardData["timeSinks"];

  onDepartmentClick?: (
    department: string
  ) => void;

  onTaskClick?: (
    task: string
  ) => void;
}

type View =
  | "task"
  | "app"
  | "department";

export function TimeSinksChart({
  data,
  onDepartmentClick,
  onTaskClick
}: Props) {
  const [view, setView] =
    useState<View>("task");

  const chartData =
    data[view].slice(0, 8);

  const handleClick = (
    payload: any
  ) => {
    const name =
      payload?.activePayload?.[0]
        ?.payload?.name;

    if (!name) return;

    if (view === "department") {
      onDepartmentClick?.(name);
    }

    if (view === "task") {
      onTaskClick?.(name);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-slate-950">
            Time sinks
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Where tracked working time
            is going.
          </p>
        </div>

        <div className="flex rounded-xl bg-slate-100 p-1">
          {(
            [
              "task",
              "app",
              "department"
            ] as View[]
          ).map(item => (
            <button
              key={item}
              onClick={() =>
                setView(item)
              }
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize ${
                view === item
                  ? "bg-white text-slate-950 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="h-80">
        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{
              left: 20,
              right: 20
            }}
            onClick={handleClick}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              horizontal={false}
            />

            <XAxis
              type="number"
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              dataKey="name"
              type="category"
              width={120}
              tickLine={false}
              axisLine={false}
              tick={{
                fontSize: 11
              }}
            />

            <Tooltip />

            <Bar
              dataKey="hours"
              fill="currentColor"
              className="text-slate-900"
              radius={[
                0,
                6,
                6,
                0
              ]}
              cursor={
                view === "app"
                  ? "default"
                  : "pointer"
              }
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}