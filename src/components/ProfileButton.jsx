
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

export default function ProfileButton({ profile, onClick }) {
  const initials = profile?.name
    ?.split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <button
      type="button"
      onClick={onClick}
      className="absolute right-5 top-5 z-[1000] rounded-full shadow-lg transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      aria-label="Open profile"
    >
      <Avatar className="size-12 border-2 border-background">
        <AvatarImage src={profile?.profilePhoto || undefined} alt={profile?.name || "Profile"} />
        <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
          {initials || "U"}
        </AvatarFallback>
      </Avatar>
    </button>
  );
}
