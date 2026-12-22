import { createPortal } from "react-dom";
import {
  X,
  MapPin,
  Globe2,
  CalendarDays,
  Plus,
  ShieldCheck,
  LogOut,
  MonitorSmartphone,
  ShieldAlert,
  ChevronRight,
} from "lucide-react";
import { useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { API_URL } from "../config";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

export default function ProfileCard({
  profile,
  onClose,
  cardRef,
  refreshProfile,
}) {
  const navigate = useNavigate();
  const { logout, logoutAll } = useAuth();

  const [logoutAction, setLogoutAction] = useState(null);
  const [logoutError, setLogoutError] = useState("");
  const [confirmLogoutAll, setConfirmLogoutAll] = useState(false);

  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [isPhotoPreviewOpen, setIsPhotoPreviewOpen] = useState(false);

  const [showAccountMenu, setShowAccountMenu] = useState(false);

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

  async function handleLogout() {
    try {
      setLogoutAction("device");
      setLogoutError("");

      await logout();
      setShowAccountMenu(false);
      onClose();
      navigate("/");
    } catch (error) {
      setLogoutError(error.message);
    } finally {
      setLogoutAction(null);
    }
  }

  async function handleLogoutAll() {
    try {
      setLogoutAction("all");
      setLogoutError("");

      await logoutAll();
      setShowAccountMenu(false);
      onClose();
      navigate("/");
    } catch (error) {
      setLogoutError(error.message);
    } finally {
      setLogoutAction(null);
      setConfirmLogoutAll(false);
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
      className="absolute right-5 top-5 z-[1000] flex max-h-[calc(100dvh-2.5rem)] w-[340px] flex-col overflow-y-auto overscroll-contain rounded-2xl border border-white/30 bg-background/90 shadow-2xl backdrop-blur-[24px] dark:border-white/15 dark:bg-black/80"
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

      {/* Account and security */}
      <div className="border-t border-white/20 px-5 py-4">
        <button
          type="button"
          onClick={() => setShowAccountMenu(true)}
          className="group flex w-full items-center gap-3 rounded-xl border border-border/60 bg-muted/30 p-3 text-left transition-all duration-200 hover:border-primary/40 hover:bg-primary/5 active:scale-[0.98]"
        >
          <div className="rounded-lg bg-primary/10 p-2">
            <ShieldCheck className="size-5 text-primary" />
          </div>

          <div className="flex-1">
            <p className="text-sm font-semibold">Account & Security</p>
            <p className="text-xs text-muted-foreground">
              Manage your account and sessions
            </p>
          </div>

          <ChevronRight className="size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-1" />
        </button>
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
          document.body,
        )}

      {showAccountMenu &&
        createPortal(
          <div
            data-account-menu
            className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => {
              setShowAccountMenu(false);
              setConfirmLogoutAll(false);
              setLogoutError("");
            }}
          >
            <div
              className="w-full max-w-sm overflow-hidden rounded-2xl border border-border/60 bg-background/95 shadow-2xl backdrop-blur-2xl animate-in fade-in zoom-in-95 slide-in-from-bottom-2 duration-300"
              onClick={(event) => event.stopPropagation()}
            >
              {/* Popup header */}
              <div className="flex items-center justify-between border-b border-border/60 px-5 py-4">
                <div>
                  <h3 className="font-semibold">Account & Security</h3>
                  <p className="text-xs text-muted-foreground">
                    Manage your active account session
                  </p>
                </div>

                <button
                  onClick={() => setShowAccountMenu(false)}
                  className="rounded-full p-2 transition hover:bg-muted"
                  aria-label="Close account menu"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-3 p-5">
                {/* Current device logout */}
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={logoutAction !== null}
                  className="flex w-full items-center gap-3 rounded-xl border border-border/60 p-3 text-left transition hover:bg-muted disabled:opacity-50"
                >
                  <div className="rounded-lg bg-muted p-2">
                    <MonitorSmartphone size={19} />
                  </div>

                  <div className="flex-1">
                    <p className="text-sm font-semibold">
                      {logoutAction === "device"
                        ? "Logging out..."
                        : "Log out from this device"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      End this device's session
                    </p>
                  </div>

                  <LogOut size={17} className="text-muted-foreground" />
                </button>

                {/* All devices logout */}
                <button
                  type="button"
                  onClick={() => setConfirmLogoutAll(true)}
                  disabled={logoutAction !== null}
                  className="flex w-full items-center gap-3 rounded-xl border border-destructive/20 p-3 text-left transition hover:bg-destructive/5 disabled:opacity-50"
                >
                  <div className="rounded-lg bg-destructive/10 p-2">
                    <ShieldAlert size={19} className="text-destructive" />
                  </div>

                  <div className="flex-1">
                    <p className="text-sm font-semibold text-destructive">
                      Log out from all devices
                    </p>
                    <p className="text-xs text-muted-foreground">
                      End every active session
                    </p>
                  </div>

                  <ChevronRight size={17} className="text-muted-foreground" />
                </button>

                {/* Confirmation */}
                {confirmLogoutAll && (
                  <div className="space-y-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 animate-in fade-in slide-in-from-top-2 duration-200">
                    <p className="text-sm font-semibold">
                      Are you absolutely sure?
                    </p>

                    <p className="text-xs leading-relaxed text-muted-foreground">
                      You will be logged out on every device, including this
                      one. You'll need to log in again.
                    </p>

                    <div className="flex gap-2">
                      <Button
                        variant="destructive"
                        className="flex-1"
                        onClick={handleLogoutAll}
                        disabled={logoutAction !== null}
                      >
                        {logoutAction === "all"
                          ? "Logging out..."
                          : "Yes, log out"}
                      </Button>

                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => setConfirmLogoutAll(false)}
                        disabled={logoutAction !== null}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                {logoutError && (
                  <p className="rounded-lg bg-destructive/10 p-3 text-xs text-destructive">
                    {logoutError}
                  </p>
                )}
              </div>

              <div className="border-t border-border/60 px-5 py-3">
                <p className="text-center text-xs text-muted-foreground">
                  Your account, your journeys, your control.
                </p>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
