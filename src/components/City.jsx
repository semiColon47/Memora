
import { useParams, useNavigate } from "react-router-dom";
import { useCities } from "../Context/Context";
import { useEffect, useState } from "react";
import Spinner from "./Spinner";
import { Button } from "@/components/ui/button";

import {
  ArrowLeft,
  CalendarDays,
  ExternalLink,
  FileText,
  Pencil,
  Save,
  X,
} from "lucide-react";

const formatDate = (date) => {
  if (!date) return "Unknown date";

  // Avoid timezone shifting for YYYY-MM-DD dates
  const isDateOnly =
    typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date);

  const parsedDate = isDateOnly
    ? new Date(
        Number(date.slice(0, 4)),
        Number(date.slice(5, 7)) - 1,
        Number(date.slice(8, 10))
      )
    : new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long",
  }).format(parsedDate);
};

function City() {
  const { currentCity, setCity, isLoading, updateCity } = useCities();

  const { id } = useParams();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [editDate, setEditDate] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    setIsEditing(false);
    setSaveError("");
    setCity(id);
  }, [id, setCity]);

  if (isLoading) return <Spinner />;

  if (!currentCity?.id) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-sm text-muted-foreground">
          City not found.
        </p>
      </div>
    );
  }

  const { cityName, country, emoji, date, notes } = currentCity;

  function handleEdit() {
    setEditDate(date || "");
    setEditNotes(notes || "");
    setSaveError("");
    setIsEditing(true);
  }

  function handleCancel() {
    setEditDate(date || "");
    setEditNotes(notes || "");
    setSaveError("");
    setIsEditing(false);
  }

  async function handleSave() {
    console.log("Save button clicked");
    console.log("City ID:", id);

    setIsSaving(true);
    setSaveError("");

    try {
      const success = await updateCity(id, {
        date: editDate || null,
        notes: editNotes.trim() || null,
      });

      console.log("Update result:", success);

      if (success) {
        setIsEditing(false);
      } else {
        setSaveError(
          "Unable to save changes. Please try again."
        );
      }
    } catch (error) {
      console.error("Update error:", error);
      setSaveError(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto p-4">

      {/* Destination header */}
      <div className="min-w-0">
        <span className="text-xs font-medium uppercase tracking-widest text-primary">
          Destination
        </span>

        <h2 className="mt-2 break-words text-2xl font-bold tracking-tight text-foreground">
          {emoji} {cityName}
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          {country}
        </p>
      </div>

      {/* Visited date */}
      <div className="space-y-3 border-y py-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <CalendarDays className="size-5 text-primary" />
          </div>

          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">
              Date visited
            </p>

            {!isEditing && (
              <p className="break-words text-sm font-semibold text-foreground">
                {formatDate(date)}
              </p>
            )}
          </div>
        </div>

        {isEditing && (
          <input
            type="date"
            value={editDate}
            onChange={(e) => setEditDate(e.target.value)}
            className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        )}
      </div>

      {/* Personal notes */}
      <div className="rounded-xl border bg-card p-4">
        <div className="mb-3 flex items-center gap-2">
          <FileText className="size-4 text-primary" />

          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Your memories
          </h3>
        </div>

        {isEditing ? (
          <textarea
            value={editNotes}
            onChange={(e) => setEditNotes(e.target.value)}
            rows={5}
            placeholder="Write about your experience..."
            className="w-full resize-y rounded-lg border bg-background p-3 text-sm leading-6 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        ) : (
          <p className="whitespace-pre-wrap break-words text-sm leading-7 text-foreground/80">
            {notes || "No memories added yet."}
          </p>
        )}
      </div>

      {/* Edit / Save / Cancel */}
      {isEditing ? (
        <div className="space-y-2">
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isSaving}
            >
              <X className="mr-2 size-4" />
              Cancel
            </Button>

            <Button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="flex-1"
            >
              <Save className="mr-2 size-4" />
              {isSaving ? "Saving..." : "Save changes"}
            </Button>
          </div>

          {saveError && (
            <p className="text-xs text-destructive">
              {saveError}
            </p>
          )}
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={handleEdit}
          className="w-full"
        >
          <Pencil className="mr-2 size-4" />
          Edit memories
        </Button>
      )}

      {/* Wikipedia link */}
      <a
        href={`https://en.wikipedia.org/wiki/${encodeURIComponent(cityName)}`}
        target="_blank"
        rel="noreferrer"
        className="group flex items-center justify-between rounded-xl border bg-card p-4 transition-all duration-200 hover:border-primary/30 hover:bg-primary/[0.02]"
      >
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
            <ExternalLink className="size-4 text-primary" />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Learn more
            </p>

            <p className="mt-1 text-sm font-medium text-foreground transition-colors group-hover:text-primary">
              Explore {cityName}
            </p>
          </div>
        </div>

        <ExternalLink className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
      </a>

      {/* Back button */}
      <Button
        type="button"
        variant="outline"
        onClick={() => navigate("/app/cities")}
        disabled={isSaving}
        className="mt-auto w-full"
      >
        <ArrowLeft className="mr-2 size-4" />
        Back to all destinations
      </Button>

    </div>
  );
}

export default City;
