import {
  Calculator,
  X
} from "lucide-react";

import type {
  HeadlineMetrics
} from "../../types/dashboard.types";

interface Props {
  headline: HeadlineMetrics;
  open: boolean;
  onClose: () => void;
}

export function MethodologyDrawer({
  headline,
  open,
  onClose
}: Props) {
  if (!open) {
    return null;
  }

  const methodology =
    headline.methodology;

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 bg-slate-950/20 backdrop-blur-[1px]"
      />

      <aside className="fixed right-0 top-0 z-50 h-full w-full overflow-y-auto bg-white shadow-2xl sm:max-w-xl">
        <div className="sticky top-0 flex items-start justify-between border-b border-slate-100 bg-white p-6">
          <div>
            <div className="flex items-center gap-2 text-slate-500">
              <Calculator size={16} />

              <span className="text-xs font-semibold uppercase tracking-wider">
                Methodology
              </span>
            </div>

            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              How are these numbers calculated?
            </h2>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-7 p-6">
          <section>
            <h3 className="font-semibold text-slate-950">
              Observation window
            </h3>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <Value
                label="From"
                value={
                  methodology.observationStart ??
                  "—"
                }
              />

              <Value
                label="To"
                value={
                  methodology.observationEnd ??
                  "—"
                }
              />

              <Value
                label="Calendar span"
                value={`${methodology.observedCalendarDays} days`}
              />

              <Value
                label="Monthly factor"
                value={`${methodology.monthlyProjectionFactor.toFixed(
                  3
                )}×`}
              />
            </div>
          </section>

          <section className="border-t border-slate-100 pt-6">
            <h3 className="font-semibold text-slate-950">
              Recoverable time
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              Only activity explicitly
              normalised as repetitive is
              considered automation-eligible.
              We model 60% of that time as
              recoverable under an automation
              scenario.
            </p>

            <Formula>
              Repetitive hours × 60% ×
              monthly projection factor
            </Formula>

            <p className="mt-3 text-sm font-medium text-slate-900">
              ={" "}
              {headline.recoverableHoursMonthly.toFixed(
                1
              )}{" "}
              hours/month
            </p>
          </section>

          <section className="border-t border-slate-100 pt-6">
            <h3 className="font-semibold text-slate-950">
              Recoverable labour cost
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              Each activity is joined to
              HRMS compensation and valued
              using the employee's canonical
              hourly labour cost. Activities
              without compensation metadata
              contribute to time metrics but
              not rupee estimates.
            </p>

            <Formula>
              Repetitive labour cost × 60% ×
              monthly projection factor
            </Formula>

            <p className="mt-3 text-sm font-medium text-slate-900">
              ={" "}
              {formatINR(
                headline.recoverableCostMonthlyInr
              )}
              /month
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Compensation coverage:{" "}
              {methodology.costCoveragePercent.toFixed(
                1
              )}
              % of repetitive minutes.
            </p>
          </section>

          <section className="border-t border-slate-100 pt-6">
            <h3 className="font-semibold text-slate-950">
              Why 60%?
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              The dataset identifies whether
              work is repetitive, but it does
              not contain task-level
              automation feasibility or
              implementation-effort data.
              Therefore 60% is presented as a
              scenario assumption rather than
              an observed fact. It leaves 40%
              of repetitive effort for human
              review, exceptions, hand-offs
              and residual manual work.
            </p>
          </section>

          <section className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Important
            </p>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              These values estimate labour
              capacity potentially recoverable
              through automation. They are not
              equivalent to immediate cash
              savings or headcount reduction.
            </p>
          </section>
        </div>
      </aside>
    </>
  );
}

function Value({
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

      <p className="mt-1 font-semibold text-slate-900">
        {value}
      </p>
    </div>
  );
}

function Formula({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-6 text-slate-700">
      {children}
    </div>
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