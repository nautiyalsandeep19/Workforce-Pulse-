import {
  RotateCcw
} from "lucide-react";

import type {
  DashboardFilters as Filters
} from "../../types/dashboard.types";

interface Props {
  filters: Filters;

  departments: string[];
  tasks: string[];

  onChange: (
    filters: Filters
  ) => void;
}

export function DashboardFilters({
  filters,
  departments,
  tasks,
  onChange
}: Props) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
      <select
        value={
          filters.department ?? ""
        }
        onChange={event =>
          onChange({
            ...filters,
            department:
              event.target.value ||
              undefined
          })
        }
        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-slate-400"
      >
        <option value="">
          All departments
        </option>

        {departments.map(
          department => (
            <option
              key={department}
              value={department}
            >
              {department}
            </option>
          )
        )}
      </select>

      <select
        value={
          filters.taskCategory ?? ""
        }
        onChange={event =>
          onChange({
            ...filters,
            taskCategory:
              event.target.value ||
              undefined
          })
        }
        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-slate-400"
      >
        <option value="">
          All tasks
        </option>

        {tasks.map(task => (
          <option
            key={task}
            value={task}
          >
            {task}
          </option>
        ))}
      </select>

      {(filters.department ||
        filters.taskCategory) && (
        <button
          onClick={() =>
            onChange({})
          }
          className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          <RotateCcw size={15} />
          Clear
        </button>
      )}
    </div>
  );
}