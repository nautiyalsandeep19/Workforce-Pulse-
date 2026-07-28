import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import type {
  WeeklyTrend
} from "../../types/dashboard.types";

interface Props {
  data: WeeklyTrend[];
}

export function WeeklyTrendChart({
  data
}: Props) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="font-semibold text-slate-950">
          Repetitive work trend
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Share of tracked time marked
          repetitive week over week.
        </p>
      </div>

      <div className="h-80">
        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <LineChart
            data={data}
            margin={{
              left: -10,
              right: 15,
              top: 10
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis
              dataKey="week"
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              tickLine={false}
              axisLine={false}
              unit="%"
            />

            <Tooltip
              formatter={value => [
                `${Number(value).toFixed(
                  1
                )}%`,
                "Repetitive share"
              ]}
            />

            <Line
              type="monotone"
              dataKey="repetitiveShare"
              stroke="currentColor"
              className="text-slate-900"
              strokeWidth={2.5}
              dot={{
                r: 4
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}