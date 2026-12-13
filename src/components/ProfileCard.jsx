import { createPortal } from "react-dom";
import { X, MapPin, Globe2, CalendarDays, Plus } from "lucide-react";
import { useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { API_URL } from "../config";

export default function ProfileCard({
  profile,
  onClose,
  cardRef,
  refreshProfile,
}) {

  const fileInputRef = useRef(null);
const [isUploading, setIsUploading] = useState(false);
const [uploadMessage, setUploadMessage] = useState("");
const [uploadError, setUploadError] = useState("");
const [isPhotoPreviewOpen, setIsPhotoPreviewOpen] = useState(false);

async function handlePhotoUpload(event) {
  const file = event.target.files[0];

  if (!file) return;

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    setUploadError("Only JPG, PNG and WebP images are allowed.");
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    setUploadError("Image size must be under 2 MB.");
    return;
  }

  const formData = new FormData();
  formData.append("photo", file);

  try {
    setIsUploading(true);
    setUploadError("");
    setUploadMessage("");

    const response = await fetch(`${API_URL}/profile/photo`, {
      method: "POST",
      credentials: "include",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Photo upload failed.");
    }

    setUploadMessage("Profile photo updated!");
    refreshProfile(profile?.favouriteDestination);
  } catch (error) {
    setUploadError(error.message);
  } finally {
    setIsUploading(false);
    event.target.value = "";
  }
}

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
        <div className="relative mb-3">
  <Avatar
  className="size-20 cursor-zoom-in border-4 border-background shadow-lg"
  onClick={() => {
    if (profile?.profilePhoto) {
      setIsPhotoPreviewOpen(true);
    }
  }}
>
    <AvatarImage
      src={profile?.profilePhoto || undefined}
      alt={profile?.name || "Profile"}
    />
    <AvatarFallback className="bg-primary text-xl font-bold text-primary-foreground">
      {initials || "U"}
    </AvatarFallback>
  </Avatar>

  <button
    type="button"
    onClick={() => fileInputRef.current?.click()}
    disabled={isUploading}
    className="absolute bottom-0 right-0 flex size-7 items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground shadow-md transition hover:scale-110 disabled:opacity-50"
    title="Change profile photo"
  >
    {isUploading ? (
      <span className="size-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
    ) : (
      <Plus size={15} />
    )}
  </button>

  <input
    ref={fileInputRef}
    type="file"
    accept="image/jpeg,image/png,image/webp"
    className="hidden"
    onChange={handlePhotoUpload}
  />
</div>

{uploadMessage && (
  <p className="mb-2 text-xs text-green-500">{uploadMessage}</p>
)}

{uploadError && (
  <p className="mb-2 text-xs text-destructive">{uploadError}</p>
)}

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
      {isPhotoPreviewOpen &&
  profile?.profilePhoto &&
  createPortal(
    <div
      className="fixed inset-0 z-[99999] flex h-screen w-screen items-center justify-center bg-black/70 p-5 backdrop-blur-xl animate-in fade-in duration-300"
      onClick={() => setIsPhotoPreviewOpen(false)}
    >
      <button
        type="button"
        onClick={() => setIsPhotoPreviewOpen(false)}
        className="absolute right-6 top-6 flex size-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
        aria-label="Close photo preview"
      >
        <X size={22} />
      </button>

      <img
        src={profile.profilePhoto}
        alt={profile.name || "Profile photo"}
        className="max-h-[85vh] max-w-[90vw] rounded-2xl object-contain shadow-2xl animate-in zoom-in-95 duration-300"
        onClick={(event) => event.stopPropagation()}
      />
    </div>,
    document.body
  )}
    </div>
  );
}
