import { useCities } from "../Context/Context";
import { useOutletContext, useLocation } from "react-router-dom";
import CityItem from "./CityItem";
import Spinner from "./Spinner";
import Message from "./Message";
import { MapPin } from "lucide-react";

export default function CityList() {
  const { cities, isLoading, error } = useCities();
 const { search, refreshProfile, profile } = useOutletContext();

  const location = useLocation();
  const geocodingError = location.state?.geocodingError;

  const filteredCities = cities.filter((city) =>
    `${city.cityName} ${city.country}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Saved destinations</h2>
        <span className="text-xs text-muted-foreground">
          {filteredCities.length} results
        </span>
      </div>

      <ul className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pb-3 pr-1">
        {isLoading && <Spinner />}

        {!isLoading && error && <Message message={error} />}

        {!isLoading && !error && geocodingError && (
          <Message message={geocodingError} />
        )}

        {!isLoading &&
          !error &&
          !geocodingError &&
          filteredCities.map((city) => (
            <CityItem el={city} key={city.id} refreshProfile={refreshProfile}   profile={profile} />
          ))}

        {!isLoading && !error && !geocodingError && cities.length === 0 && (
          <li className="flex flex-col items-center gap-3 py-12 text-center">
            <MapPin className="size-10 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">
              Your travel journal is empty. Click anywhere on the map to add
              your first destination.
            </p>
          </li>
        )}

        {!isLoading &&
          !error &&
          !geocodingError &&
          cities.length > 0 &&
          filteredCities.length === 0 && (
            <li className="py-10 text-center text-sm text-muted-foreground">
              No destinations match "{search}".
            </li>
          )}
      </ul>
    </>
  );
}
