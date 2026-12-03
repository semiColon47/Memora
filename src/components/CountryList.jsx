
import CountryItem from "./CountryItem";
import Spinner from "./Spinner";
import Message from "./Message";
import { useCities } from "../Context/Context";

export default function CountryList() {
  const { cities, isLoading, selectedCountry } = useCities();

  if (isLoading) return <Spinner />;

  if (!cities.length) {
    return <Message message="Add your first city by clicking on a city on the map." />;
  }

  // Group cities by country
  const countries = cities.reduce((arr, city) => {
    const existingCountry = arr.find(
      (item) => item.country === city.country
    );

    if (existingCountry) {
      existingCountry.cities.push(city);
    } else {
      arr.push({
        country: city.country,
        emoji: city.emoji,
        cities: [city],
      });
    }

    return arr;
  }, []);

  // Show most explored countries first
  countries.sort((a, b) => b.cities.length - a.cities.length);

  const mostExplored = countries[0];

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-5 overflow-hidden p-5">
      {/* Header */}
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Your travel statistics
        </span>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          Your world<span className="text-primary">.</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Everywhere you've left a memory.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border bg-card p-3">
          <p className="text-2xl font-semibold tabular-nums">
            {countries.length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Countries visited
          </p>
        </div>

        <div className="rounded-xl border bg-card p-3">
          <p className="text-2xl font-semibold tabular-nums">
            {cities.length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Cities explored
          </p>
        </div>
      </div>

      {/* Most explored country */}
      <div className="rounded-xl bg-primary/5 p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Most explored
        </p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="text-2xl">{mostExplored.emoji}</span>
            <span className="truncate text-sm font-semibold">
              {mostExplored.country}
            </span>
          </div>
          <span className="shrink-0 text-xs font-medium text-primary">
            {mostExplored.cities.length} cities
          </span>
        </div>
      </div>

      {/* Country list */}
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Your countries</h2>
          <span className="text-xs text-muted-foreground">
            {selectedCountry ? "1 selected" : `${countries.length} total`}
          </span>
        </div>

        <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pb-2 pr-1">
          {countries.map((country) => (
            <CountryItem
              key={country.country}
              country={country}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}

