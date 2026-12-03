
import { useCities } from "../Context/Context";
import { MapPin, Check } from "lucide-react";

function CountryItem({ country }) {
  const { selectedCountry, selectCountry } = useCities();

  const isSelected = selectedCountry === country.country;

  function handleClick() {
    selectCountry(isSelected ? null : country.country);
  }

  return (
    <li>
      <button
        onClick={handleClick}
        className={`w-full rounded-xl border p-3 text-left transition-all ${
          isSelected
            ? "border-primary bg-primary/5"
            : "border-border bg-card hover:border-primary/40 hover:bg-muted/40"
        }`}
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{country.emoji}</span>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">
              {country.country}
            </p>
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="size-3" />
              {country.cities.length}{" "}
              {country.cities.length === 1 ? "city" : "cities"}
            </p>
          </div>

          {isSelected && (
            <Check className="size-4 shrink-0 text-primary" />
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {country.cities.map((city) => (
            <span
              key={city.id}
              className="rounded-md bg-muted px-2 py-1 text-[11px] text-muted-foreground"
            >
              {city.cityName}
            </span>
          ))}
        </div>
      </button>
    </li>
  );
}

export default CountryItem;
