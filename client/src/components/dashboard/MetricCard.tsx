import type {
  LucideIcon
} from "lucide-react";

interface Props {
  title: string;
  value: string;
  description: string;

  icon: LucideIcon;
}

export function MetricCard({
  title,
  value,
  description,
  icon: Icon
}: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
          <Icon size={17} />
        </div>
      </div>

      <p className="text-3xl font-semibold tracking-tight text-slate-950">
        {value}
      </p>

      <p className="mt-2 text-xs leading-5 text-slate-500">
        {description}
      </p>
    </div>
  );
}