import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { mockZones } from "@/data/mockZones";
import { DashboardLiveClient } from "@/features/dashboard/DashboardLiveClient";

export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8">
      <DashboardHeader />
      <DashboardLiveClient initialZones={mockZones} />
    </main>
  );
}
