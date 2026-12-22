import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

import PageNav from "../components/PageNav";
import { Button } from "@/components/ui/button";

import { ArrowRight, Globe2, MapPin, LockKeyhole, Mail } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const location = useLocation();
  const successMessage = location.state?.message;
  const { login } = useAuth();

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setIsSubmitting(true);

    try {
      await login(email, password);
    } catch (error) {
      if (error.message === "Failed to fetch") {
        setError("Unable to connect to the server. Please try again.");
      } else {
        setError(error.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  }
  return (
    <main className="relative min-h-dvh overflow-hidden bg-background">
      <PageNav />

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 top-40 size-96 rounded-full bg-primary/5 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-0 size-96 rounded-full bg-sky-200/30 blur-3xl" />

      <section className="relative mx-auto flex min-h-[80dvh] max-w-7xl items-center justify-center px-5 py-12">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-border bg-card shadow-xl shadow-slate-200/50 md:grid-cols-2">
          {/* LEFT: Login form */}
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
            {/* Heading */}
            <div className="mb-9">
              <div className="mb-6 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Globe2 className="size-6" />
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                Welcome back
              </h1>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Sign in to continue exploring your world and tracking your
                adventures.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {successMessage && (
                <div
                  role="status"
                  className="rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-700"
                >
                  {successMessage}
                </div>
              )}
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                >
                  {error}
                </div>
              )}

              {/* Email */}
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email address
                </label>

                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                  <input
                    type="email"
                    id="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                    className="h-12 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium">
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                  <input
                    type="password"
                    id="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                    className="h-12 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-12 w-full rounded-xl text-base font-semibold shadow-md shadow-primary/20 transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                {isSubmitting ? "Signing in..." : "Login to Memora"}
                {!isSubmitting && <ArrowRight className="ml-2 size-4" />}
              </Button>
            </form>

            <p className="mt-7 text-center text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-primary hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>

          {/* RIGHT: Travel visual */}
          <div className="relative hidden min-h-[570px] flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-900 p-10 text-white md:flex">
            {/* Decorative circles */}
            <div className="absolute -right-24 -top-24 size-80 rounded-full border border-white/10" />
            <div className="absolute -right-12 -top-12 size-56 rounded-full border border-white/10" />
            <div className="absolute -bottom-32 -left-24 size-96 rounded-full border border-white/10" />

            {/* Top content */}
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium backdrop-blur-sm">
                <MapPin className="size-4" />
                Your world, your stories
              </div>
            </div>

            {/* Globe illustration */}
            <div className="relative z-10 flex flex-1 items-center justify-center py-12">
              <div className="relative flex size-64 items-center justify-center rounded-full border border-white/20 bg-white/10 shadow-2xl shadow-black/20 backdrop-blur-sm">
                <div className="absolute inset-5 rounded-full border border-dashed border-white/30" />

                <div className="absolute inset-12 rounded-full border border-white/20" />

                <Globe2 className="size-32 stroke-[1] text-white" />

                {/* Floating pins */}
                <div className="absolute left-4 top-12 flex size-10 items-center justify-center rounded-xl bg-white text-blue-600 shadow-lg">
                  <MapPin className="size-5" />
                </div>

                <div className="absolute bottom-8 right-3 flex size-10 items-center justify-center rounded-xl bg-white text-blue-600 shadow-lg">
                  <MapPin className="size-5" />
                </div>

                <div className="absolute -right-3 top-16 flex size-10 items-center justify-center rounded-xl bg-white text-blue-600 shadow-lg">
                  <MapPin className="size-5" />
                </div>
              </div>
            </div>

            {/* Bottom content */}
            <div className="relative z-10">
              <h2 className="text-3xl font-bold leading-tight">
                Every city has
                <br />a story worth remembering.
              </h2>

              <p className="mt-4 max-w-sm text-sm leading-7 text-blue-100">
                Keep your journeys organized, remember the places you've
                visited, and make every adventure count.
              </p>

              <div className="mt-8 flex items-center gap-2 text-sm font-medium text-blue-100">
                <Globe2 className="size-4" />
                Explore. Discover. Remember.
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}


