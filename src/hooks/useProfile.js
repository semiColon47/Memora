
import { useEffect, useState } from "react";

const BASE_URL = "http://localhost:5000/api";

export function useProfile(isProfileOpen) {
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);
  function refreshProfile(favouriteDestination) {
  setProfile((currentProfile) => ({
    ...currentProfile,
    favouriteDestination,
  }));

  setRefreshKey((currentKey) => currentKey + 1);
}

  useEffect(() => {

    const controller = new AbortController();
    async function fetchProfile() {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch(`${BASE_URL}/profile`, {
          credentials: "include",
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch profile.");
        }

        setProfile(data.profile);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchProfile();

    return () => controller.abort();
}, [isProfileOpen, refreshKey]);

 return { profile, isLoading, error, refreshProfile };
}
