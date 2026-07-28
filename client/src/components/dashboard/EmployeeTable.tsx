import {
  ChevronRight
} from "lucide-react";

import type {
  EmployeeAnalytics
} from "../../types/dashboard.types";

interface Props {
  employees: EmployeeAnalytics[];

  onEmployeeClick: (
    employee: EmployeeAnalytics
  ) => void;
}

export function EmployeeTable({
  employees,
  onEmployeeClick
}: Props) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-5">
        <h2 className="font-semibold text-slate-950">
          Employees
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Who is carrying the most
          repetitive work?
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100 text-left text-xs text-slate-500">
              <th className="px-5 py-3 font-medium">
                Employee
              </th>

              <th className="px-5 py-3 font-medium">
                Role
              </th>

              <th className="px-5 py-3 font-medium">
                Tracked
              </th>

              <th className="px-5 py-3 font-medium">
                Repetitive
              </th>

              <th className="px-5 py-3 font-medium">
                Repetitive cost
              </th>

              <th />
            </tr>
          </thead>

          <tbody>
            {employees.map(
              employee => (
                <tr
                  key={
                    employee.employeeId
                  }
                  onClick={() =>
                    onEmployeeClick(
                      employee
                    )
                  }
                  className="cursor-pointer border-b border-slate-50 transition hover:bg-slate-50"
                >
                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-slate-900">
                      {employee.name}
                    </p>

                    <p className="text-xs text-slate-500">
                      {
                        employee.department
                      }{" "}
                      ·{" "}
                      {
                        employee.employeeId
                      }
                    </p>
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {employee.role ??
                      "Metadata unavailable"}
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-700">
                    {employee.trackedHours.toFixed(
                      1
                    )}
                    h
                  </td>

                  <td className="px-5 py-4">
                    <div>
                      <span className="text-sm font-medium text-slate-900">
                        {employee.repetitiveShare.toFixed(
                          1
                        )}
                        %
                      </span>

                      <div className="mt-2 h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full bg-slate-800"
                          style={{
                            width: `${Math.min(
                              employee.repetitiveShare,
                              100
                            )}%`
                          }}
                        />
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-700">
                    {employee.repetitiveCostInr ===
                    null
                      ? "—"
                      : formatINR(
                          employee.repetitiveCostInr
                        )}
                  </td>

                  <td className="px-5 py-4">
                    <ChevronRight
                      size={16}
                      className="text-slate-400"
                    />
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function formatINR(
  value: number
) {
  return new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }
  ).format(value);
}