import { useState } from "react";
import { Link } from "react-router-dom";
import { useCities } from "../Context/Context";

const BASE_URL = "http://localhost:5000/api";

const formatDate = (date) =>
  new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long",
  }).format(new Date(date));

export default function CityItem({ el: city, refreshProfile, profile }) {
  const { currentCity, deleteCity } = useCities();
  const [isFavouriteLoading, setIsFavouriteLoading] = useState(false);
  const { cityName, country, emoji, date, id, position } = city;
  const isFavourite =
    profile?.favouriteDestination === `${cityName}, ${country}`;

  async function handleFavourite() {
    try {
      setIsFavouriteLoading(true);

      const response = await fetch(
        `${BASE_URL}/profile/favourite-destination`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ cityId: id }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update favourite destination.",
        );
      }

      refreshProfile(data.favouriteDestination);
    } catch (error) {
      console.error("Favourite destination error:", error);
      alert(error.message);
    } finally {
      setIsFavouriteLoading(false);
    }
  }

  return (
    <li>
      <Link
        className={`group flex items-center gap-3 rounded-xl border px-4 py-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
          currentCity.id === id
            ? "border-primary/50 bg-primary/5 shadow-sm ring-1 ring-primary/20"
            : "border-border bg-card hover:border-primary/40 hover:bg-accent/40"
        }`}
        to={`${id}?lat=${position.lat}&lng=${position.lng}`}
      >
        <span className="text-2xl leading-none">{emoji}</span>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="truncate text-sm font-semibold text-foreground">
            {cityName}
          </h3>

          <time className="text-xs text-muted-foreground">
            {formatDate(date)}
          </time>
        </div>

        <button
          className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xl transition-colors duration-200 ${
            isFavourite
              ? "text-yellow-400"
              : "text-muted-foreground hover:text-yellow-400"
          }`}
          type="button"
          aria-label={
            isFavourite
              ? `Remove ${cityName} from favourites`
              : `Set ${cityName} as favourite`
          }
          disabled={isFavouriteLoading}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleFavourite();
          }}
        >
          ★
        </button>

        <button
          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors duration-200 hover:bg-destructive hover:text-destructive-foreground"
          type="button"
          aria-label={`Delete ${cityName}`}
          onClick={(e) => {
            deleteCity(id);
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          &times;
        </button>
      </Link>
    </li>
  );
}
