import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Wrench
} from "lucide-react";

import type {
  DashboardData
} from "../../types/dashboard.types";

interface Props {
  data:
    DashboardData["dataQuality"];
}

export function DataQualityCard({
  data
}: Props) {
  const activity =
    data.activity;

  const employees =
    data.employees;

  const join =
    data.join;

  const items = [
    {
      label: "Raw activity",
      value: activity.rawRows,
      icon: Database
    },

    {
      label: "Valid activity",
      value: activity.validRows,
      icon: CheckCircle2
    },

    {
      label: "Rows fixed",
      value: activity.fixedRows,
      icon: Wrench
    },

    {
      label: "Rows dropped",
      value: activity.droppedRows,
      icon: AlertTriangle
    }
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <h2 className="font-semibold text-slate-950">
          Data quality
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Cleaning and join decisions
          behind these numbers.
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(item => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl bg-slate-50 p-4"
            >
              <Icon
                size={16}
                className="mb-3 text-slate-500"
              />

              <p className="text-2xl font-semibold text-slate-950">
                {item.value}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {item.label}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-5 grid gap-3 border-t border-slate-100 pt-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <QualityItem
          label="HR records"
          value={employees.rawRecords}
        />

        <QualityItem
          label="Unique employees"
          value={employees.uniqueEmployees}
        />

        <QualityItem
          label="Missing metadata"
          value={
            join.employeesWithoutMetadata
              .length
          }
        />

        <QualityItem
          label="Metadata, no activity"
          value={
            join.metadataWithoutActivity
              .length
          }
        />
      </div>

      {(join.employeesWithoutMetadata
        .length > 0 ||
        join.metadataWithoutActivity
          .length > 0) && (
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          {join.employeesWithoutMetadata
            .length > 0 && (
            <p>
              Activity without HR metadata:{" "}
              <strong>
                {join.employeesWithoutMetadata.join(
                  ", "
                )}
              </strong>
            </p>
          )}

          {join.metadataWithoutActivity
            .length > 0 && (
            <p className="mt-1">
              HR metadata without activity:{" "}
              <strong>
                {join.metadataWithoutActivity.join(
                  ", "
                )}
              </strong>
            </p>
          )}
        </div>
      )}
    </section>
  );
}

function QualityItem({
  label,
  value
}: {
  label: string;
  value: number;
}) {
  return (
    <div>
      <p className="font-semibold text-slate-900">
        {value}
      </p>

      <p className="text-xs text-slate-500">
        {label}
      </p>
    </div>
  );
}