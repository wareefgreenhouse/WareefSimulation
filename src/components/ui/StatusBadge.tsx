import type { ReactNode } from "react";

type StatusTone = "good" | "warning" | "danger" | "neutral" | "info";

type StatusBadgeProps = {
  tone: StatusTone;
  children: ReactNode;
};

const toneClasses: Record<StatusTone, string> = {
  good: "border-emerald-200 bg-emerald-50 text-emerald-700",
  warning: "border-amber-200 bg-amber-50 text-amber-700",
  danger: "border-rose-200 bg-rose-50 text-rose-700",
  neutral: "border-zinc-200 bg-zinc-100 text-zinc-700",
  info: "border-sky-200 bg-sky-50 text-sky-700",
};

export function StatusBadge({ tone, children }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-[11px] font-semibold tracking-[0.06em] text-left ${toneClasses[tone]}`}
    >
      {children}
    </span>
  );
}
