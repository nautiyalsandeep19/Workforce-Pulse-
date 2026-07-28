import {
 Activity,
  Calculator,
  Download
} from "lucide-react";

interface Props {
  onMethodologyClick: () => void;
}

export function DashboardHeader({
  onMethodologyClick
}: Props) {
  return (
    <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="mb-2 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-white">
            <Activity size={18} />
          </div>

          <span className="text-sm font-medium text-slate-500">
            Workforce Intelligence
          </span>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
          Workforce Pulse
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Find repetitive work, labour cost
          and automation opportunities.
        </p>
      </div>

      <div className="flex gap-2">
  <button
    onClick={onMethodologyClick}
    className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
  >
    <Calculator size={16} />

    Methodology
  </button>

  <button
    disabled
    className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-400"
  >
    <Download size={16} />

    Export summary
  </button>
</div>
    </header>
  );
}