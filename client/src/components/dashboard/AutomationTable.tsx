import type {
  AutomationOpportunity
} from "../../types/dashboard.types";

interface Props {
  data: AutomationOpportunity[];

  onTaskClick?: (
    task: string
  ) => void;
}

export function AutomationTable({
  data,
  onTaskClick
}: Props) {
  const top = data.slice(0, 5);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="font-semibold text-slate-950">
          Automation priorities
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Ranked using repetitive volume,
          repetitiveness, employee coverage
          and labour cost.
        </p>
      </div>

      <div className="space-y-3">
        {top.map(
          (item, index) => (
            <button
              key={item.taskCategory}
              onClick={() =>
                onTaskClick?.(
                  item.taskCategory
                )
              }
              className="grid w-full grid-cols-[32px_1fr_auto] items-center gap-3 rounded-xl p-3 text-left transition hover:bg-slate-50"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-600">
                {index + 1}
              </div>

              <div className="min-w-0">
                <div className="flex items-center justify-between gap-4">
                  <p className="truncate text-sm font-medium text-slate-900">
                    {item.taskCategory}
                  </p>

                  <span className="text-xs text-slate-500">
                    {item.repetitiveHours.toFixed(
                      1
                    )}{" "}
                    repetitive hrs
                  </span>
                </div>

                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-slate-900"
                    style={{
                      width: `${Math.min(
                        item.priorityScore,
                        100
                      )}%`
                    }}
                  />
                </div>
              </div>

              <div className="min-w-14 text-right">
                <p className="text-lg font-semibold text-slate-950">
                  {item.priorityScore.toFixed(
                    0
                  )}
                </p>

                <p className="text-[10px] uppercase tracking-wide text-slate-400">
                  score
                </p>
              </div>
            </button>
          )
        )}

        {top.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">
            No automation opportunities
            for these filters.
          </p>
        )}
      </div>
    </section>
  );
}