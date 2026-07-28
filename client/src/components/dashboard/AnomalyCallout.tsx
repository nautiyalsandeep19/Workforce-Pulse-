import {
  AlertTriangle
} from "lucide-react";

import type {
  Anomaly
} from "../../types/dashboard.types";

interface Props {
  anomalies: Anomaly[];
}

export function AnomalyCallout({
  anomalies
}: Props) {
  if (anomalies.length === 0) {
    return null;
  }

  const anomaly =
    anomalies[0];

  return (
    <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
      <div className="flex gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <AlertTriangle
            size={19}
          />
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Leadership insight
            </p>

            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium uppercase text-amber-700">
              {anomaly.severity}
            </span>
          </div>

          <h2 className="mt-2 font-semibold text-amber-950">
            {anomaly.title}
          </h2>

          <p className="mt-1 text-sm leading-6 text-amber-900">
            {anomaly.description}
          </p>

          <p className="mt-3 text-xs leading-5 text-amber-700">
            Why flagged:{" "}
            {anomaly.reason}
          </p>
        </div>
      </div>
    </section>
  );
}