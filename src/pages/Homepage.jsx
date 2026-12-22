import { Link } from "react-router-dom";
import PageNav from "../components/PageNav";
import { Button } from "@/components/ui/button";

import {
  ArrowRight,
  ArrowUpRight,
  Globe2,
  MapPin,
  Plane,
  Compass,
  Map,
  Sparkles,
  Bookmark,
  Navigation,
  Check,
} from "lucide-react";

const features = [
  {
    icon: Map,
    number: "01",
    title: "Your world, mapped.",
    description:
      "See the places you've visited come together on one beautiful interactive map.",
  },
  {
    icon: Bookmark,
    number: "02",
    title: "Every city has a story.",
    description:
      "Save your favourite destinations and keep the memories attached to them.",
  },
  {
    icon: Globe2,
    number: "03",
    title: "A journey worth remembering.",
    description:
      "Build a personal record of the cities and countries you've explored.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create your space",
    description: "Sign up and create your own personal travel journal.",
    icon: Sparkles,
  },
  {
    number: "02",
    title: "Add your places",
    description: "Save cities you've visited and mark them on your map.",
    icon: MapPin,
  },
  {
    number: "03",
    title: "Watch your world grow",
    description: "Build a collection of places and experiences over time.",
    icon: Globe2,
  },
];

function MapVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[600px]">
      {/* Map canvas */}
      <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] border border-border bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-100 shadow-2xl shadow-primary/10 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950">
        {/* Grid */}
        <div
          className="absolute inset-0 opacity-[0.17]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #64748b 1px, transparent 1px), linear-gradient(to bottom, #64748b 1px, transparent 1px)",
            backgroundSize: "34px 34px",
          }}
        />

        {/* Decorative map shapes */}
        <div className="absolute -left-[8%] top-[8%] h-[45%] w-[43%] rotate-12 rounded-[45%] bg-emerald-200/50 blur-[1px] dark:bg-emerald-900/30" />
        <div className="absolute right-[5%] top-[12%] h-[35%] w-[40%] -rotate-12 rounded-[48%] bg-emerald-200/50 dark:bg-emerald-900/30" />
        <div className="absolute bottom-[-8%] left-[28%] h-[43%] w-[48%] rotate-12 rounded-[45%] bg-emerald-200/50 dark:bg-emerald-900/30" />

        {/* Map routes */}
        <svg
          viewBox="0 0 600 480"
          className="absolute inset-0 h-full w-full"
          fill="none"
          preserveAspectRatio="xMidYMid meet"
        >
          <path
            d="M105 245 C155 90 280 120 315 220 S435 360 505 170"
            stroke="#2563eb"
            strokeWidth="2.5"
            strokeDasharray="7 8"
            strokeLinecap="round"
            opacity=".75"
          />
          <path
            d="M160 355 C230 300 300 330 380 270"
            stroke="#2563eb"
            strokeWidth="2"
            strokeDasharray="5 8"
            strokeLinecap="round"
            opacity=".45"
          />
        </svg>

        {/* Map pins */}
        <div className="absolute left-[17%] top-[40%] flex size-9 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/30 ring-4 ring-white/70 dark:ring-slate-800">
          <MapPin className="size-4" />
        </div>

        <div className="absolute left-[51%] top-[45%] flex size-9 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/30 ring-4 ring-white/70 dark:ring-slate-800">
          <MapPin className="size-4" />
        </div>

        <div className="absolute right-[14%] top-[27%] flex size-9 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/30 ring-4 ring-white/70 dark:ring-slate-800">
          <MapPin className="size-4" />
        </div>

        <div className="absolute bottom-[20%] right-[30%] flex size-9 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/30 ring-4 ring-white/70 dark:ring-slate-800">
          <MapPin className="size-4" />
        </div>

        {/* Top label */}
        <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/70 bg-white/85 px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-900/85 dark:text-white sm:left-6 sm:top-6">
          <span className="size-2 rounded-full bg-emerald-500" />
          Your personal world map
        </div>

        {/* Floating city card */}
        <div className="absolute bottom-[9%] left-[5%] w-[min(210px,65%)] rounded-2xl border border-white/70 bg-white/90 p-3 shadow-xl shadow-slate-900/10 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/90 sm:bottom-[10%] sm:left-[7%] sm:p-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Navigation className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                A place to remember
              </p>
              <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                New adventures
              </p>
            </div>
          </div>
        </div>

        {/* Floating destination card */}
        <div className="absolute right-[4%] top-[53%] w-[min(175px,45%)] rounded-2xl border border-white/70 bg-white/90 p-3 shadow-xl shadow-slate-900/10 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/90 sm:right-[6%] sm:top-[55%] sm:p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Your journey
            </span>
            <Sparkles className="size-3.5 text-primary" />
          </div>
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            Made of memories.
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            One destination at a time.
          </p>
        </div>

        {/* Small floating icon */}
        <div className="absolute right-[8%] top-[8%] flex size-11 items-center justify-center rounded-2xl border border-white/70 bg-white/90 text-primary shadow-lg backdrop-blur-md dark:border-white/10 dark:bg-slate-900/90">
          <Plane className="size-5" />
        </div>
      </div>

      {/* Bottom floating note */}
      <div className="relative mx-auto -mt-5 flex w-[88%] items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-xl sm:absolute sm:-bottom-6 sm:-left-6 sm:mt-0 sm:w-auto sm:p-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Compass className="size-5" />
        </div>
        <div>
          <p className="text-xs font-semibold text-card-foreground">
            Every journey matters.
          </p>
          <p className="text-[11px] text-muted-foreground">
            Keep yours in one place.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Homepage() {
  return (
    <main className="min-h-dvh overflow-hidden bg-background">
      <PageNav />

      {/* HERO */}
      <section className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-14 sm:px-8 sm:pt-20 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-2 lg:gap-12 lg:px-12 lg:py-20">
        <div className="relative z-10 animate-fade-up">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-2 text-xs font-semibold text-primary">
            <Sparkles className="size-3.5" />
            Your world. Your memories.
          </div>

          <h1 className="max-w-2xl text-[2.65rem] font-bold leading-[1.08] tracking-[-0.045em] text-foreground sm:text-6xl lg:text-[4.4rem]">
            Every place has a story.
            <span className="mt-2 block text-primary">
              Make yours memorable.
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8">
            Meet Memora, your personal travel journal. Save the cities you've
            explored, mark your journeys on a map, and keep the memories of
            every place you visit.
          </p>

          <div className="mt-8 flex flex-col gap-3 min-[420px]:flex-row min-[420px]:items-center">
            <Button
              asChild
              size="lg"
              className="h-12 rounded-full px-7 text-sm font-semibold shadow-lg shadow-primary/20 transition-all duration-300 hover:-translate-y-0.5"
            >
              <Link to="/register">
                Start your journey
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>

            <Button
              asChild
              variant="ghost"
              size="lg"
              className="h-12 rounded-full px-6 text-sm font-medium"
            >
              <Link to="/login">
                Already have an account?
                <ArrowUpRight className="ml-2 size-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 border-t border-border pt-6">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Check className="size-4 text-primary" />
              Personal travel journal
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Check className="size-4 text-primary" />
              Interactive map
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Check className="size-4 text-primary" />
              Your own space
            </div>
          </div>
        </div>

        <div className="relative z-0 px-1 pb-7 pt-2 sm:px-5 lg:px-0 lg:py-8">
          <MapVisual />
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="relative flex min-h-screen min-h-[100svh] items-center overflow-hidden border-y border-border bg-background px-5 py-20 sm:px-8 lg:px-12">
        {/* Background decoration */}
        <div className="pointer-events-none absolute -right-40 top-1/2 size-[550px] -translate-y-1/2 rounded-full bg-primary/10 blur-[120px]" />
        <div className="pointer-events-none absolute left-0 top-0 h-full w-full opacity-[0.035] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:60px_60px]" />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-16 lg:grid-cols-2 lg:gap-12">
          {/* TEXT CONTENT */}
          <div className="relative z-10">
            <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-border bg-card/70 px-4 py-2 backdrop-blur">
              <span className="size-2 rounded-full bg-primary" />
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                A little more than a map
              </span>
            </div>

            <h2 className="max-w-2xl text-5xl font-bold leading-[1.08] tracking-[-0.045em] text-foreground sm:text-6xl lg:text-7xl">
              Your travels deserve
              <span className="mt-2 block bg-gradient-to-r from-zinc-400 via-slate-300 to-zinc-500 bg-clip-text text-transparent dark:from-zinc-300 dark:via-white dark:to-zinc-400">
                a place of their own.
              </span>
            </h2>

            <p className="mt-8 max-w-lg text-base leading-8 text-muted-foreground sm:text-lg">
              Every journey leaves something behind: a favourite street, a
              beautiful city, a moment you wish you could revisit. Memora brings
              those experiences together in one personal space, so your
              adventures never become just another memory.
            </p>

            <div className="mt-12 flex items-center gap-4">
              <div className="flex -space-x-2">
                <span className="flex size-10 items-center justify-center rounded-full border-2 border-background bg-primary/15 text-primary">
                  <MapPin className="size-4" />
                </span>
                <span className="flex size-10 items-center justify-center rounded-full border-2 border-background bg-muted text-muted-foreground">
                  <Compass className="size-4" />
                </span>
                <span className="flex size-10 items-center justify-center rounded-full border-2 border-background bg-primary/10 text-primary">
                  <Globe2 className="size-4" />
                </span>
              </div>
              <p className="text-sm font-medium text-muted-foreground">
                Every place. Every story. Yours to keep.
              </p>
            </div>
          </div>

          {/* VISUAL COMPOSITION */}
          <div className="relative mx-auto flex aspect-square w-full max-w-[520px] items-center justify-center">
            {/* Circular background */}
            <div className="absolute size-[82%] rounded-full border border-border/80" />
            <div className="absolute size-[64%] rounded-full border border-dashed border-primary/25" />
            <div className="absolute size-[45%] rounded-full bg-primary/10 blur-3xl" />

            {/* Route illustration */}
            <svg
              viewBox="0 0 500 500"
              className="absolute inset-0 size-full"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M105 325 C145 90 285 95 250 225 S345 390 405 155"
                stroke="currentColor"
                strokeOpacity="0.35"
                strokeWidth="2"
                strokeDasharray="6 9"
              />
              <circle cx="105" cy="325" r="5" fill="currentColor" />
              <circle cx="250" cy="225" r="5" fill="currentColor" />
              <circle cx="405" cy="155" r="5" fill="currentColor" />
            </svg>

            {/* Main destination card */}
            <div className="absolute left-[9%] top-[17%] w-[65%] rotate-[-5deg] rounded-2xl border border-border bg-card p-3 shadow-2xl shadow-black/10 sm:p-4">
              <div className="relative h-40 overflow-hidden rounded-xl sm:h-52">
                {/* Travel photograph */}
                <img
                  src="/im-1.jfif"
                  alt="Beautiful travel destination"
                  className="h-full w-full object-cover"
                />

                {/* Dark overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-800">
                  A place to remember
                </span>
              </div>

              <div className="flex items-center justify-between px-1 pb-1 pt-4">
                <div>
                  <p className="text-lg font-bold text-foreground">
                    Somewhere beautiful.
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    A memory worth keeping
                  </p>
                </div>
                <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <MapPin className="size-4" />
                </div>
              </div>
            </div>

            {/* Floating memory card */}
            <div className="absolute bottom-[12%] right-[1%] w-[54%] rotate-[5deg] rounded-2xl border border-border bg-card p-4 shadow-xl shadow-black/10 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
                  Your travel journal
                </span>
                <Globe2 className="size-4 text-muted-foreground" />
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <MapPin className="size-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Places explored
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Collected in one space
                    </p>
                  </div>
                </div>
                <div className="h-px bg-border" />
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                    <Compass className="size-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Stories remembered
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Never just another trip
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Small floating accent */}
            <div className="absolute right-[13%] top-[9%] flex size-12 items-center justify-center rounded-2xl border border-border bg-card shadow-lg">
              <Plane className="size-5 -rotate-12 text-primary" />
            </div>

            <div className="absolute bottom-[19%] left-[5%] size-3 rounded-full bg-primary shadow-[0_0_24px_8px] shadow-primary/20" />
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="mb-12 max-w-2xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-primary">
            Made for your journeys
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            Everything you need to remember where you've been.
          </h2>
          <p className="mt-5 text-sm leading-7 text-muted-foreground sm:text-base">
            A simple and personal way to collect your travel experiences.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.number}
                className="group rounded-3xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 sm:p-8"
              >
                <div className="mb-10 flex items-center justify-between">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-5" />
                  </div>
                  <span className="text-xs font-semibold tracking-widest text-muted-foreground">
                    {feature.number}
                  </span>
                </div>

                <h3 className="text-lg font-semibold tracking-tight text-card-foreground">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-muted/30 px-5 py-20 sm:px-8 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Simple by design
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
              Your journey starts here.
            </h2>
            <p className="mt-5 text-sm leading-7 text-muted-foreground sm:text-base">
              Three simple steps to create your personal travel journal.
            </p>
          </div>

          <div className="grid gap-10 md:grid-cols-3 md:gap-8">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div key={step.number} className="relative text-center">
                  <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl border border-primary/15 bg-primary/5 text-primary">
                    <Icon className="size-7" />
                  </div>
                  <p className="mb-2 text-xs font-bold tracking-widest text-primary">
                    STEP {step.number}
                  </p>
                  <h3 className="text-lg font-semibold text-foreground">
                    {step.title}
                  </h3>
                  <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 py-20 sm:px-8 lg:py-28">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-primary px-6 py-16 text-center text-primary-foreground sm:px-12 sm:py-20">
          <div className="absolute -right-20 -top-32 size-80 rounded-full border border-white/10" />
          <div className="absolute -bottom-48 -left-20 size-96 rounded-full border border-white/10" />

          <div className="relative z-10 mx-auto max-w-2xl">
            <div className="mx-auto mb-6 flex size-14 items-center justify-center rounded-2xl bg-white/15">
              <Compass className="size-7" />
            </div>

            <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">
              Your world is waiting to be remembered.
            </h2>

            <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-primary-foreground/75 sm:text-base">
              Start building your personal collection of places, journeys and
              memories with Memora.
            </p>

            <Button
              asChild
              size="lg"
              className="mt-8 h-12 rounded-full bg-white px-7 font-semibold text-primary shadow-lg transition-all hover:-translate-y-0.5 hover:bg-white/90"
            >
              <Link to="/register">
                Create your Memora
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border px-5 py-8 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <Link
            to="/"
            className="text-xl font-bold tracking-tight text-foreground"
          >
            memora<span className="text-primary">.</span>
          </Link>

          <p className="text-center text-xs text-muted-foreground">
            A little space for everywhere you've been.
          </p>

          <div className="flex items-center gap-5 text-xs font-medium text-muted-foreground">
            <Link to="/login" className="transition-colors hover:text-primary">
              Login
            </Link>
            <Link
              to="/register"
              className="transition-colors hover:text-primary"
            >
              Get started
            </Link>
          </div>
        </div>

        <p className="mx-auto mt-7 max-w-7xl text-center text-[11px] text-muted-foreground sm:text-left">
          © {new Date().getFullYear()} Memora. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
