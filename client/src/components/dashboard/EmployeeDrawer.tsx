import {
  X
} from "lucide-react";

import type {
  EmployeeAnalytics
} from "../../types/dashboard.types";

interface Props {
  employee:
    | EmployeeAnalytics
    | null;

  onClose: () => void;
}

export function EmployeeDrawer({
  employee,
  onClose
}: Props) {
  if (!employee) {
    return null;
  }

  const peer =
    employee.peerComparison;

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 bg-slate-950/20 backdrop-blur-[1px]"
      />

      <aside className="fixed right-0 top-0 z-50 h-full w-full overflow-y-auto bg-white shadow-2xl sm:max-w-lg">
        <div className="sticky top-0 flex items-start justify-between border-b border-slate-100 bg-white p-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Employee profile
            </p>

            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              {employee.name}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {employee.role ??
                "Role unavailable"}
              {" · "}
              {employee.department}
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-7 p-6">
          <div className="grid grid-cols-2 gap-3">
            <MiniMetric
              label="Tracked time"
              value={`${employee.trackedHours.toFixed(
                1
              )}h`}
            />

            <MiniMetric
              label="Repetitive time"
              value={`${employee.repetitiveHours.toFixed(
                1
              )}h`}
            />

            <MiniMetric
              label="Repetitive share"
              value={`${employee.repetitiveShare.toFixed(
                1
              )}%`}
            />

            <MiniMetric
              label="Repetitive cost"
              value={
                employee.repetitiveCostInr ===
                null
                  ? "Unknown"
                  : formatINR(
                      employee.repetitiveCostInr
                    )
              }
            />
          </div>

          <section>
            <h3 className="text-sm font-semibold text-slate-950">
              Top repetitive tasks
            </h3>

            <div className="mt-3 space-y-2">
              {employee.topRepetitiveTasks.map(
                (task, index) => (
                  <div
                    key={
                      task.taskCategory
                    }
                    className="flex items-center justify-between rounded-xl bg-slate-50 p-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-400">
                        {index + 1}
                      </span>

                      <span className="text-sm font-medium text-slate-800">
                        {
                          task.taskCategory
                        }
                      </span>
                    </div>

                    <span className="text-sm text-slate-600">
                      {task.hours.toFixed(
                        1
                      )}
                      h
                    </span>
                  </div>
                )
              )}

              {employee
                .topRepetitiveTasks
                .length === 0 && (
                <p className="text-sm text-slate-500">
                  No repetitive tasks
                  recorded.
                </p>
              )}
            </div>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-slate-950">
              Same-role comparison
            </h3>

            {!employee.role ? (
              <p className="mt-3 text-sm text-slate-500">
                Role metadata is
                unavailable.
              </p>
            ) : peer.peerCount ===
              0 ? (
              <p className="mt-3 text-sm text-slate-500">
                No same-role peers are
                available for comparison.
              </p>
            ) : (
              <div className="mt-3 rounded-xl border border-slate-200 p-4">
                <div className="flex justify-between">
                  <span className="text-sm text-slate-500">
                    {employee.name}
                  </span>

                  <strong className="text-sm">
                    {employee.repetitiveShare.toFixed(
                      1
                    )}
                    %
                  </strong>
                </div>

                <div className="mt-3 flex justify-between">
                  <span className="text-sm text-slate-500">
                    Peer average
                  </span>

                  <strong className="text-sm">
                    {peer.peerAverageRepetitiveShare?.toFixed(
                      1
                    )}
                    %
                  </strong>
                </div>

                <p className="mt-4 border-t border-slate-100 pt-4 text-sm text-slate-600">
                  {formatDifference(
                    peer.differencePercentagePoints
                  )}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Compared with{" "}
                  {peer.peerCount} other{" "}
                  {employee.role}
                  {peer.peerCount === 1
                    ? ""
                    : "s"}
                  .
                </p>
              </div>
            )}
          </section>
        </div>
      </aside>
    </>
  );
}

function MiniMetric({
  label,
  value
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-xs text-slate-500">
        {label}
      </p>

      <p className="mt-2 text-xl font-semibold text-slate-950">
        {value}
      </p>
    </div>
  );
}

function formatDifference(
  value: number | null
) {
  if (value === null) {
    return "";
  }

  if (value > 0) {
    return `${value.toFixed(
      1
    )} percentage points above the same-role peer average.`;
  }

  if (value < 0) {
    return `${Math.abs(value).toFixed(
      1
    )} percentage points below the same-role peer average.`;
  }

  return "In line with the same-role peer average.";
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