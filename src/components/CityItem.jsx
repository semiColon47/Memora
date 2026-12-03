import { Link } from "react-router-dom";
import { useCities } from "../Context/Context";
const formatDate = (date) =>
  new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long",
  }).format(new Date(date));

export default function CityItem({ el: city }) {
  const { currentCity, deleteCity } = useCities();
  const { cityName, emoji, date, id, position } = city;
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
