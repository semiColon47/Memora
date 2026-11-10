
import { useParams } from "react-router-dom";
import { useCities } from "../Context/Context";
import { useEffect } from "react";
import Spinner from "./Spinner";
import BackButton from "./BackButton";

import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

const formatDate = (date) => {
  if (!date) return "Unknown date";

  const parsedDate = new Date(date);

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
  const { currentCity, setCity, isLoading } = useCities();
  const { id } = useParams();

  useEffect(() => {
    setCity(id);
  }, [id]);

  if (isLoading) return <Spinner />;

  const { cityName, emoji, date, notes } = currentCity;

  return (
    <Card className="w-full max-w-md max-h-[70vh] overflow-y-auto border-none rounded-lg bg-[var(--color-dark--2)] text-[var(--color-light--1)] shadow-md">

      <CardContent className="flex flex-col gap-5 px-7.5 py-5">

        {/* City name */}
        <div className="flex flex-col gap-[5px]">
          <h6 className="text-[11px] font-black uppercase tracking-wide text-[var(--color-light--1)]">
            City name
          </h6>

          <h3 className="flex items-center gap-2.5 text-[19px] font-semibold">
            <span className="text-[2rem] leading-none">
              {emoji}
            </span>
            {cityName}
          </h3>
        </div>

        {/* Visited date */}
        <div className="flex flex-col gap-[5px]">
          <h6 className="text-[11px] font-black uppercase tracking-wide text-[var(--color-light--1)]">
            You went to {cityName} on
          </h6>

          <p className="text-base">
            {formatDate(date)}
          </p>
        </div>

        {/* Notes */}
        {notes && (
          <div className="flex flex-col gap-[5px]">
            <h6 className="pt-4 text-[11px] font-black uppercase tracking-wide text-[var(--color-light--1)]">
              Your notes
            </h6>

            <p className="text-base leading-relaxed">
              {notes}
            </p>
          </div>
        )}

        {/* Wikipedia */}
        <div className="my-2 flex flex-col gap-2 py-2">
          <h6 className="text-[11px] font-black uppercase tracking-wide text-[var(--color-light--1)]">
            Learn more
          </h6>

          <a
            href={`https://en.wikipedia.org/wiki/${encodeURIComponent(cityName)}`}
            target="_blank"
            rel="noreferrer"
            className="text-base text-[var(--color-brand--1)] underline-offset-4 hover:underline"
          >
            Check out {cityName} on Wikipedia →
          </a>
        </div>

      </CardContent>

      <CardFooter className="px-7.5 pb-5 pt-0">
        <BackButton backToCities={true} />
      </CardFooter>

    </Card>
  );
}

export default City;
