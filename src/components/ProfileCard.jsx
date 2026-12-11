import { X, MapPin, Globe2, CalendarDays } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";

export default function ProfileCard({ profile, onClose, cardRef }) {
  const initials = profile?.name
    ?.split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div
      ref={cardRef}
    className="absolute right-5 top-5 z-[1000] w-[340px] overflow-hidden rounded-2xl border border-white/30 bg-white/[0.06] shadow-2xl backdrop-blur-[24px] dark:border-white/15 dark:bg-black/[0.06]"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/20 px-5 py-4">
        <div>
          <h2 className="text-lg font-semibold">My Profile</h2>
          <p className="text-xs text-muted-foreground">Your travel journey</p>
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          aria-label="Close profile"
        >
          <X className="size-4" />
        </Button>
      </div>

      {/* Profile identity */}
      <div className="flex flex-col items-center px-5 py-6 text-center">
        <Avatar className="mb-3 size-20 border-4 border-background shadow-lg">
          <AvatarImage
            src={profile?.profilePhoto || undefined}
            alt={profile?.name || "Profile"}
          />
          <AvatarFallback className="bg-primary text-xl font-bold text-primary-foreground">
            {initials || "U"}
          </AvatarFallback>
        </Avatar>

        <h3 className="text-xl font-bold">{profile?.name || "Your Name"}</h3>

        <p className="mt-1 text-sm text-muted-foreground">
          {profile?.bio || "Your journey, your memories."}
        </p>
      </div>

      {/* Travel statistics */}
      <div className="grid grid-cols-2 gap-3 px-5 pb-5">
        <div className="rounded-xl border border-white/15 bg-white/[0.03] p-4 text-center backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.02]">
          <MapPin className="mx-auto mb-2 size-5 text-primary" />

          <p className="text-2xl font-bold">{profile?.citiesVisited ?? 0}</p>

          <p className="text-xs text-muted-foreground">Cities visited</p>
        </div>

        <div className="rounded-xl border border-white/15 bg-white/[0.03] p-4 text-center backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.02]">
          <Globe2 className="mx-auto mb-2 size-5 text-primary" />

          <p className="text-2xl font-bold">{profile?.countriesVisited ?? 0}</p>

          <p className="text-xs text-muted-foreground">Countries visited</p>
        </div>
      </div>

      {/* Additional details */}
      <div className="space-y-4 border-t border-white/20 px-5 py-5">
        {/* Member since */}
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <CalendarDays className="size-5 text-primary" />
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Member since</p>
            <p className="text-sm font-medium">
              {profile?.memberSince
                ? new Date(profile.memberSince).toLocaleDateString("en-IN", {
                    month: "long",
                    year: "numeric",
                  })
                : "Not available"}
            </p>
          </div>
        </div>

        {/* Favourite destination */}
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <MapPin className="size-5 text-primary" />
          </div>

          <div>
            <p className="text-xs text-muted-foreground">
              Favourite destination
            </p>
            <p className="text-sm font-medium">
              {profile?.favouriteDestination || "Not added yet"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
