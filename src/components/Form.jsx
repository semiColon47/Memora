
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CalendarDays, FileText, MapPin, Plus } from "lucide-react";

import { useUrlPosition } from "../hooks/useUrlPosition";
import Spinner from "./Spinner.jsx";
import { useCities } from "../Context/Context.jsx";

export function convertToEmoji(countryCode) {
  const codePoints = countryCode
    .toUpperCase()
    .split("")
    .map((char) => 127397 + char.charCodeAt());

  return String.fromCodePoint(...codePoints);
}

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function Form() {
  const [cityName, setCityName] = useState("");
  const [emoji, setEmoji] = useState("");
  const [country, setCountry] = useState("");
  const [geocodingError, setGeocodingError] = useState("");
  const [isLoadingGeocoding, setIsLoadingGeocoding] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [date, setDate] = useState(getTodayDate);
  const [notes, setNotes] = useState("");

  const { createCity } = useCities();
  const navigate = useNavigate();
  const { mapLat, mapLng } = useUrlPosition();

  useEffect(() => {
    if (
      mapLat == null ||
      mapLng == null ||
      mapLat === "" ||
      mapLng === ""
    ) {
      return;
    }

    async function fetchCityData() {
      try {
        setGeocodingError("");
        setIsLoadingGeocoding(true);

        const response = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${mapLat}&longitude=${mapLng}`,
        );

        if (!response.ok) {
          throw new Error("Could not fetch location data.");
        }

        const data = await response.json();

        if (!data.countryCode) {
          throw new Error(
            "That doesn't seem to be a city. Try selecting another location.",
          );
        }

        setCityName(data.city || data.locality || "");
        setCountry(data.countryName || "");
        setEmoji(convertToEmoji(data.countryCode));
      } catch (err) {
        setGeocodingError(err.message);
      } finally {
        setIsLoadingGeocoding(false);
      }
    }

    fetchCityData();
  }, [mapLat, mapLng]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!cityName.trim() || !country.trim()) return;

    setIsSaving(true);

    try {
      const success = await createCity({
        cityName: cityName.trim(),
        country,
        emoji,
        date,
        notes,
        position: { lat: mapLat, lng: mapLng },
      });

      if (success) {
        navigate("/app/cities");
      }
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoadingGeocoding) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-5"
    >
      {/* Header */}
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          New destination
        </span>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
          Add a city<span className="text-primary">.</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Save a place and the memories you made there.
        </p>
      </div>

      {/* Location error */}
      {geocodingError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {geocodingError}
        </div>
      )}

      {/* City name */}
      <div className="space-y-2">
        <label
          htmlFor="cityName"
          className="text-sm font-medium text-foreground"
        >
          City name
        </label>

        <div className="flex items-center gap-3 rounded-xl border bg-background px-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
          <MapPin className="size-4 shrink-0 text-muted-foreground" />
          <input
            required
            id="cityName"
            value={cityName}
            onChange={(e) => setCityName(e.target.value)}
            placeholder="Enter city name"
            className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          {emoji && <span className="text-xl">{emoji}</span>}
        </div>
      </div>

      {/* Country */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">
          Country
        </label>
        <div className="flex h-12 items-center rounded-xl border bg-muted/40 px-3 text-sm text-muted-foreground">
          {country || "Select a location on the map"}
        </div>
      </div>

      {/* Visit date */}
      <div className="space-y-2">
        <label
          htmlFor="date"
          className="text-sm font-medium text-foreground"
        >
          Date visited
        </label>

        <div className="flex items-center gap-3 rounded-xl border bg-background px-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
          <CalendarDays className="size-4 shrink-0 text-muted-foreground" />
          <input
            required
            type="date"
            id="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-12 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none"
          />
        </div>
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <label
          htmlFor="notes"
          className="text-sm font-medium text-foreground"
        >
          Your memories
          <span className="ml-1 font-normal text-muted-foreground">
            (optional)
          </span>
        </label>

        <div className="rounded-xl border bg-background p-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
          <div className="mb-2 flex items-center gap-2 text-muted-foreground">
            <FileText className="size-4" />
            <span className="text-xs">Trip notes</span>
          </div>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="What made this place special?"
            rows={4}
            className="w-full resize-none bg-transparent text-sm leading-6 text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="mt-auto flex flex-col gap-3 pt-2">
        <button
          type="submit"
          disabled={!cityName.trim() || !country.trim() || isSaving}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="size-4" />
          {isSaving ? "Saving..." : "Save destination"}
        </button>

        <button
          type="button"
          onClick={() => navigate("/app/cities")}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border bg-background text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Cancel
        </button>
      </div>
    </form>
  );
}

export default Form;
