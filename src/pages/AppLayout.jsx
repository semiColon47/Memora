import { Outlet } from "react-router-dom";
import Map from "../components/Map";
import Sidebar from "../components/Sidebar";

import { useState } from "react";
import { useProfile } from "../hooks/useProfile";

export default function AppLayout() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { profile, isLoading, error, refreshProfile } =
    useProfile(isProfileOpen);
  console.log("AppLayout profile:", profile);
  console.log("AppLayout loading:", isLoading);
  console.log("AppLayout error:", error);
  return (
    <div className="flex h-dvh gap-3 bg-background p-3">
      {/* Navigation rail */}
      <Sidebar
        profile={profile}
        onProfileClick={() => setIsProfileOpen((open) => !open)}
      />

      {/* Page content */}
      <main className="flex w-[360px] shrink-0 flex-col overflow-hidden rounded-2xl border bg-card">
        <Outlet context={{ refreshProfile, profile }} />
      </main>

      {/* Main map */}
      <Map
        profile={profile}
        isProfileOpen={isProfileOpen}
        onProfileClose={() => setIsProfileOpen(false)}
        refreshProfile={refreshProfile}
      />
    </div>
  );
}
