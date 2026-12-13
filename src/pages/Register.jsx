import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext"
import { API_URL } from "../config";

import PageNav from "../components/PageNav";
import { Button } from "@/components/ui/button";

import {
  ArrowRight,
  Globe2,
  MapPin,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";

export default function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [isVerificationStep, setIsVerificationStep] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setIsVerificationStep(true);
      setSuccess(
        "Verification code sent to your email. Please check your inbox.",
      );
      setPassword("");
      setConfirmPassword("");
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

  async function handleVerifyEmail(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!/^\d{6}$/.test(verificationCode)) {
      setError("Please enter a valid 6-digit verification code.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(
        `${API_URL}/api/auth/verify-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            email: email.trim(),
            code: verificationCode.trim(),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Email verification failed.");
      }

      navigate("/login", {
  replace: true,
  state: {
    message: "Email verified successfully! Please log in to access your Memora account.",
  },
});
    } catch (error) {
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResendVerification() {
    setError("");
    setSuccess("");

    setIsSubmitting(true);

    try {
      const response = await fetch(
        `${API_URL}/api/auth/resend-verification`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            email: email.trim(),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to resend verification code.");
      }

      setIsVerificationStep(true);
      setVerificationCode("");
      setSuccess("A new verification code has been sent to your Gmail.");
    } catch (error) {
      setError(error.message);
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
          {/* LEFT: Register form */}
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
            <div className="mb-7">
              <div className="mb-6 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Globe2 className="size-6" />
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                {isVerificationStep
                  ? "Verify your email"
                  : "Create your account"}
              </h1>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {isVerificationStep
                  ? `We sent a 6-digit verification code to ${email}. Enter it below to activate your account.`
                  : "Start saving your journeys, discovering places, and remembering every adventure."}
              </p>
            </div>

            {/* Registration / Verification form */}
            {!isVerificationStep ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                  >
                    {error}
                  </div>
                )}

                {success && (
                  <div
                    role="status"
                    className="rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-700"
                  >
                    {success}
                  </div>
                )}

                {/* Name */}
                <div className="space-y-2">
                  <label htmlFor="name" className="text-sm font-medium">
                    Full name
                  </label>

                  <div className="relative">
                    <UserRound className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                    <input
                      type="text"
                      id="name"
                      placeholder="Your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                      disabled={isSubmitting}
                      required
                      className="h-12 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>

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
                      disabled={isSubmitting}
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
                      placeholder="At least 8 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="new-password"
                      minLength={8}
                      disabled={isSubmitting}
                      required
                      className="h-12 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>

                {/* Confirm password */}
                <div className="space-y-2">
                  <label
                    htmlFor="confirmPassword"
                    className="text-sm font-medium"
                  >
                    Confirm password
                  </label>

                  <div className="relative">
                    <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                    <input
                      type="password"
                      id="confirmPassword"
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      autoComplete="new-password"
                      disabled={isSubmitting}
                      required
                      className="h-12 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-12 w-full rounded-xl text-base font-semibold shadow-md shadow-primary/20 transition-all hover:-translate-y-0.5 hover:shadow-lg"
                >
                  {isSubmitting ? "Creating account..." : "Create account"}
                  {!isSubmitting && <ArrowRight className="ml-2 size-4" />}
                </Button>

                <button
                  type="button"
                  onClick={handleResendVerification}
                  disabled={isSubmitting || !email.trim()}
                  className="w-full text-sm font-medium text-primary hover:underline disabled:opacity-50"
                >
                  Already registered? Resend verification code
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyEmail} className="space-y-4">
                {success && <p className="text-sm text-green-600">{success}</p>}
                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                  >
                    {error}
                  </div>
                )}
                <div className="space-y-2">
                  <label
                    htmlFor="verificationCode"
                    className="text-sm font-medium"
                  >
                    Verification code
                  </label>

                  <input
                    type="text"
                    id="verificationCode"
                    placeholder="Enter your 6-digit code"
                    value={verificationCode}
                    onChange={(e) =>
                      setVerificationCode(
                        e.target.value.replace(/\D/g, "").slice(0, 6),
                      )
                    }
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="one-time-code"
                    required
                    disabled={isSubmitting}
                    className="h-12 w-full rounded-xl border border-input bg-background px-4 text-center text-lg tracking-[0.4em] outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting || verificationCode.length !== 6}
                  className="h-12 w-full rounded-xl text-base font-semibold"
                >
                  {isSubmitting ? "Verifying..." : "Verify email"}
                </Button>
              </form>
            )}

            <p className="mt-7 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-primary hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>

          {/* RIGHT: Travel visual */}
          <div className="relative hidden min-h-[650px] flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-900 p-10 text-white md:flex">
            <div className="absolute -right-24 -top-24 size-80 rounded-full border border-white/10" />
            <div className="absolute -right-12 -top-12 size-56 rounded-full border border-white/10" />
            <div className="absolute -bottom-32 -left-24 size-96 rounded-full border border-white/10" />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium backdrop-blur-sm">
                <MapPin className="size-4" />
                Your world, your stories
              </div>
            </div>

            <div className="relative z-10 flex flex-1 items-center justify-center py-12">
              <div className="relative flex size-64 items-center justify-center rounded-full border border-white/20 bg-white/10 shadow-2xl shadow-black/20 backdrop-blur-sm">
                <div className="absolute inset-5 rounded-full border border-dashed border-white/30" />
                <div className="absolute inset-12 rounded-full border border-white/20" />

                <Globe2 className="size-32 stroke-[1] text-white" />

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

            <div className="relative z-10">
              <h2 className="text-3xl font-bold leading-tight">
                Your next adventure
                <br />
                starts here.
              </h2>

              <p className="mt-4 max-w-sm text-sm leading-7 text-blue-100">
                Create your personal travel journal. Save cities, capture
                memories, and build a map of your life.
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
