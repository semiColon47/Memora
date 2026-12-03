
import { Link } from "react-router-dom";
import PageNav from "../components/PageNav";
import { Button } from "@/components/ui/button";

import {
  ArrowRight,
  Globe2,
  MapPin,
  Plane,
  Compass,
  Map,
  Sparkles,
} from "lucide-react";

export default function Homepage() {
  return (
    <main className="min-h-dvh overflow-hidden bg-background">
      <PageNav />

      {/* HERO SECTION */}
      <section className="mx-auto grid min-h-[calc(100dvh-4rem)] max-w-7xl items-center gap-8 px-5 py-6 lg:grid-cols-2 lg:gap-10 lg:px-12 lg:py-8">

        {/* LEFT: HERO CONTENT */}
        <div className="relative z-10 animate-fade-up">

          {/* Badge */}
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary">
            <Compass className="size-3.5" />
            Map · Track · Remember
          </div>

          {/* Heading */}
          <h1 className="max-w-xl text-4xl font-bold leading-[1.12] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            You travel the world.
            <br />
            <span className="text-primary">memora</span> keeps track of
            your adventures.
          </h1>

          {/* Description */}
          <p className="mt-5 max-w-lg text-sm leading-7 text-muted-foreground sm:text-base">
            A world map that tracks your footsteps into every city you can
            think of. Never forget your wonderful experiences, and show your
            friends how you have wandered the world.
          </p>

          {/* Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Button
              asChild
              size="lg"
              className="h-11 rounded-full px-6 text-sm font-semibold shadow-md shadow-primary/15 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/20"
            >
              <Link to="/login">
                Start Tracking Now
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>

            <div className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
              <Globe2 className="size-4 text-primary" />
              Your journeys, one map.
            </div>
          </div>

          {/* Feature highlights */}
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-border pt-5">

            <div className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
              <Map className="size-4 text-primary" />
              Interactive world map
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
              <MapPin className="size-4 text-primary" />
              Save your favourite cities
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
              <Sparkles className="size-4 text-primary" />
              Your personal travel journal
            </div>

          </div>
        </div>

        {/* RIGHT: TRAVEL VISUAL */}
        <div className="relative mx-auto flex aspect-square w-full max-w-[430px] items-center justify-center">

          {/* Background glow */}
          <div className="absolute inset-8 rounded-full bg-primary/5 blur-3xl" />

          {/* Globe container */}
          <div className="relative flex aspect-square w-[82%] items-center justify-center rounded-full border border-primary/15 bg-gradient-to-br from-primary/10 via-background to-sky-100/70 shadow-inner animate-float">

            {/* Rotating orbit */}
            <div className="absolute inset-[10%] animate-globe-rotate rounded-full border border-dashed border-primary/20" />

            {/* Inner orbit */}
            <div className="absolute inset-[22%] rounded-full border border-primary/10" />

            {/* Globe */}
            <div className="flex size-[48%] items-center justify-center rounded-full bg-gradient-to-br from-primary to-blue-700 text-white shadow-xl shadow-primary/25">
              <Globe2 className="size-[58%] stroke-[1.2]" />
            </div>

            {/* Destination pins */}
            <div className="absolute left-[12%] top-[28%] flex size-10 items-center justify-center rounded-xl border border-border bg-card shadow-md animate-pin [animation-delay:200ms]">
              <MapPin className="size-5 text-primary" />
            </div>

            <div className="absolute right-[10%] top-[22%] flex size-10 items-center justify-center rounded-xl border border-border bg-card shadow-md animate-pin [animation-delay:400ms]">
              <MapPin className="size-5 text-primary" />
            </div>

            <div className="absolute bottom-[16%] left-[24%] flex size-10 items-center justify-center rounded-xl border border-border bg-card shadow-md animate-pin [animation-delay:600ms]">
              <MapPin className="size-5 text-primary" />
            </div>

            <div className="absolute bottom-[25%] right-[12%] flex size-10 items-center justify-center rounded-xl border border-border bg-card shadow-md animate-pin [animation-delay:800ms]">
              <MapPin className="size-5 text-primary" />
            </div>

            {/* Floating travel card */}
            <div className="absolute -bottom-1 left-2 rounded-xl border border-border bg-card p-3 shadow-lg animate-card-float sm:left-4">
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10">
                  <Plane className="size-4 text-primary" />
                </div>

                <div>
                  <p className="text-xs font-semibold text-card-foreground">
                    Your next adventure
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Somewhere new awaits.
                  </p>
                </div>
              </div>
            </div>

            {/* Floating label */}
            <div className="absolute right-1 top-[45%] rounded-lg border border-border bg-card px-2.5 py-1.5 shadow-md sm:right-3">
              <p className="text-[11px] font-semibold text-primary">
                <Globe2 className="mr-1 inline size-3" />
                Explore the world
              </p>
            </div>

          </div>
        </div>
      </section>
    </main>
  );
}
