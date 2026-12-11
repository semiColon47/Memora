
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { LogOut } from "lucide-react";

function User({ profile, onProfileClick }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  const initials = profile?.name
    ?.split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={onProfileClick}
        title="View profile"
        aria-label="View profile"
        data-profile-trigger
        className="rounded-full transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Avatar className="size-10 ring-2 ring-border">
          <AvatarImage
            src={profile?.profilePhoto || undefined}
            alt={profile?.name || "Profile"}
          />
          <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
            {initials || "U"}
          </AvatarFallback>
        </Avatar>
      </button>

      <Button
        variant="ghost"
        size="icon"
        title="Logout"
        aria-label="Logout"
        onClick={handleLogout}
        className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
      >
        <LogOut className="size-5" />
      </Button>
    </div>
  );
}

export default User;
