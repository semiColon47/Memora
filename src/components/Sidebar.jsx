import Logo from "./Logo";
import AppNav from "./AppNav";
import User from "./User";

export default function Sidebar({ profile, onProfileClick }) {
  return (
    <aside className="flex w-[76px] shrink-0 flex-col items-center rounded-2xl border bg-card py-5 shadow-sm">
      <Logo compact />

      <AppNav />

      <div className="mt-auto">
        <User profile={profile} onProfileClick={onProfileClick} />
      </div>
    </aside>
  );
}