import { useCities } from "../Context/Context";
import { useState } from "react";
import { Outlet, useOutletContext } from "react-router-dom";
import { Search } from "lucide-react";

export default function CitiesLayout() {
  const [search, setSearch] = useState("");
  const { cities } = useCities();
  const { refreshProfile, profile } = useOutletContext();

  return (
    <section className="flex min-h-0 flex-1 flex-col p-5">

      {/* Persistent header */}
      {/* Header */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Your collection
          </span>

          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            {cities.length} {cities.length === 1 ? "city" : "cities"}
          </span>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight">
          Your journeys<span className="text-primary">.</span>
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Every place has a story.
        </p>
      </div>

        {/* Persistent search bar */}
      {/* Search */}
      <div className="mb-5 flex items-center gap-3 rounded-xl border bg-muted/40 px-3 transition-all duration-200 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
        <Search className="size-4 shrink-0 text-muted-foreground" />

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search your destinations..."
          className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />

        {search && (
          <button
            onClick={() => setSearch("")}
            className="text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            Clear
          </button>
        )}
      </div>

      {/* Changing page content */}
      <Outlet context={{ search, refreshProfile, profile }} />

    </section>
  );
}