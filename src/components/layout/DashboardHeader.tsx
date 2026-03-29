import Image from "next/image";
import { Bell } from "lucide-react";

export function DashboardHeader() {
  return (
    <header className="mb-5 rounded-2xl border border-zinc-200 bg-taupe-300 px-5 py-4 shadow-[0_8px_20px_rgba(15,23,42,0.05)] sm:px-6 sm:py-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-white">
            <Image
            src="/wareef_logo.jpg"
            alt="Wareef logo"
            width={112}
            height={112}
            className="h-full w-full object-cover"
          />
          </span>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-150">Wareef Smart Greenhouse</p>
            <h1 className="mt-1 text-2xl font-semibold text-zinc-150 sm:text-3xl">Greenhouse Control Center</h1>
            <p className="mt-1 max-w-2xl text-sm text-zinc-150">
              Monitor each strawberry zone with live sensor data and AI-assisted irrigation, disease detection, crop growth tracking, and ventilation control.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="inline-flex items-center gap-2 self-start rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700"
        >
          <Bell size={14} />
          3 Active Alerts
        </button>
      </div>
    </header>
  );
}
