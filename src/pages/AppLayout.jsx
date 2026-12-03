
import { Outlet } from "react-router-dom";
import Map from "../components/Map";
import Sidebar from "../components/Sidebar";

export default function AppLayout() {
  return (
    <div className="flex h-dvh gap-3 bg-background p-3">
      {/* Navigation rail */}
      <Sidebar />

      {/* Page content */}
      <main className="flex w-[360px] shrink-0 flex-col overflow-hidden rounded-2xl border bg-card">
        <Outlet />
      </main>

      {/* Main map */}
      <Map />
    </div>
  );
}