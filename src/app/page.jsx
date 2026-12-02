"use client";

import { useEffect, useRef, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Eye,
  EyeOff,
  ShieldCheck,
  Mail,
  Lock,
  Sun,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { AnimatedBackground } from "@/components/background/AnimatedBackground";
import { DigitalClock } from "@/components/clock/DigitalClock";
import { Logo } from "@/components/login/Logo";
import { useNow } from "@/hooks/useClock";
import { formatLongDate, greeting, getBDDate } from "@/utils/time";
import { useGetSystemSettingsQuery } from "@/features/api/systemSettingsApi";
import { siteConfig } from "@/global-config";

function getTimeQuote(date) {
  const hours = date.getHours();
  if (hours >= 5 && hours < 11) {
    return "Every policy begins with a great start. Make today productive.";
  }
  if (hours >= 11 && hours < 16) {
    return "Peak business hours are here. Turn opportunities into results.";
  }
  if (hours >= 16 && hours < 18) {
    return "Afternoon operations are crucial. Stay focused and finish strong.";
  }
  if (hours >= 18 && hours < 19) {
    return "Review performance, close pending approvals and maximize results.";
  }
  return "Review reports, track underwriting activity and prepare for tomorrow.";
}

export default function LoginPage() {
  const router = useRouter();
  const { data: settingsResponse } = useGetSystemSettingsQuery();
  const settings = settingsResponse?.data || {};
  const companyName = settings.company_name || siteConfig.name;
  const companyLogo = settings.logo || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [cardLogoFailed, setCardLogoFailed] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [bgMode, setBgMode] = useState("realtime"); // "realtime" | "cycle"
  const emailInputRef = useRef(null);

  const now = useNow();
  const bdNow = getBDDate(now);
  const quote = getTimeQuote(bdNow);

  useEffect(() => {
    emailInputRef.current?.focus();
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    document.cookie = "active_browser_session=1; path=/; SameSite=Lax";

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        document.cookie = "active_browser_session=; path=/; max-age=0; SameSite=Lax";
        if (result.error === "CredentialsSignin") {
          setError("Invalid email or password.");
        } else {
          setError(result.error || "Server error. Please try again later.");
        }
        return;
      }

      router.push("/dashboard");
    } catch {
      document.cookie = "active_browser_session=; path=/; max-age=0; SameSite=Lax";
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-[100dvh] w-full overflow-hidden bg-slate-950 font-sans selection:bg-indigo-500/20 selection:text-white">
      {/* Dynamic Animated Day/Night Atmosphere Background */}
      <AnimatedBackground mode={bgMode} cycleSeconds={90} />

      <div className="relative z-10 flex min-h-[100dvh] flex-col justify-between">
        {/* Top Header Bar */}
        <header className="flex items-center justify-between gap-4 px-6 pt-6 sm:px-10">
          <Logo size="md" companyName={companyName} logoUrl={companyLogo} />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setBgMode((prev) => (prev === "realtime" ? "cycle" : "realtime"))
              }
              className="inline-flex items-center gap-1.5 text-xs font-semibold border px-3 py-1.5 rounded-full backdrop-blur-xl transition-all duration-300 text-white/80 border-white/20 bg-white/10 hover:bg-white/20 hover:text-white cursor-pointer"
              title="Toggle between Real Time sky & Dynamic Loop preview"
            >
              <Sun className="w-3.5 h-3.5 text-amber-300" />
              <span>
                {bgMode === "realtime" ? "Real Local Time" : "Day/Night Loop"}
              </span>
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <div className="flex flex-1 items-center px-5 py-8 sm:px-10">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
            {/* Left Hero Time Block (Desktop & Mobile) */}
            <section
              aria-label="Current time"
              className="w-full max-w-[460px] text-center lg:max-w-none lg:flex-1 lg:text-left"
            >
              <p
                className="text-base font-medium text-white/80"
                suppressHydrationWarning
              >
                {greeting(now)}, welcome to{" "}
                <span className="font-semibold text-white">{companyName}</span>
              </p>
              <div className="mt-3 flex justify-center lg:mt-4 lg:justify-start">
                <DigitalClock now={now} hour12 size="compact" align="left" />
              </div>
              <p
                className="mt-3 text-sm font-medium text-white/70"
                suppressHydrationWarning
              >
                {formatLongDate(now)}
              </p>
              <p
                className="mx-auto mt-5 hidden max-w-md text-[15px] leading-relaxed text-white/75 lg:mx-0 lg:block"
                suppressHydrationWarning
              >
                {quote}
              </p>
            </section>

            {/* Right Centered Glassmorphic Login Card */}
            <div className="flex w-full justify-center lg:w-auto lg:justify-end">
              <motion.section
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
                className="w-full max-w-[440px] rounded-[24px] border border-white/20 bg-slate-950/40 p-6 sm:p-8 shadow-[0_24px_70px_-24px_rgba(2,6,23,0.85)] backdrop-blur-2xl"
              >
                {/* Header inside Card */}
                <div className="flex flex-col items-center text-center">
                  <div className="w-12 h-12 bg-white/10 border border-white/20 rounded-2xl flex items-center justify-center p-2 mb-3 shadow-sm backdrop-blur-md">
                    {companyLogo && !cardLogoFailed ? (
                      <img
                        src={companyLogo}
                        alt={companyName}
                        className="w-full h-full object-contain rounded-lg"
                        onError={() => setCardLogoFailed(true)}
                      />
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        className="h-6 w-6"
                        fill="none"
                        role="img"
                        aria-label={companyName}
                      >
                        <path
                          d="M12 2.5 21 8.2v7.6L12 21.5 3 15.8V8.2L12 2.5Z"
                          stroke="#ffffff"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M12 7.6 16.6 12 12 16.4 7.4 12 12 7.6Z"
                          fill="#ffffff"
                        />
                      </svg>
                    )}
                  </div>
                  <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    Welcome back
                  </h1>
                  <p className="mt-1 text-sm text-white/70">
                    Sign in to access your business dashboard
                  </p>
                </div>

                {/* Login Form */}
                <form onSubmit={onSubmit} className="mt-6 space-y-4">
                  {/* Email / Username Input */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="login-email"
                      className="block text-xs font-medium uppercase tracking-[0.1em] text-white/75 ml-0.5"
                    >
                      Email / Username
                    </label>
                    <div className="relative flex items-center">
                      <Mail className="pointer-events-none absolute left-3.5 w-4 h-4 text-white/60" />
                      <input
                        id="login-email"
                        ref={emailInputRef}
                        autoFocus
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={loading}
                        className="w-full rounded-xl border border-white/20 bg-white/10 py-2.5 pl-11 pr-4 text-[14px] text-white placeholder:text-white/45 outline-none transition-all duration-150 ease-out hover:border-white/30 focus:border-white/60 focus:bg-white/15 focus:ring-2 focus:ring-white/30"
                        placeholder="you@company.com"
                      />
                    </div>
                  </div>

                  {/* Password Input */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-medium uppercase tracking-[0.1em] text-white/75 ml-0.5"
                    >
                      Password
                    </label>
                    <div className="relative flex items-center">
                      <Lock className="pointer-events-none absolute left-3.5 w-4 h-4 text-white/60" />
                      <input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={loading}
                        className="w-full rounded-xl border border-white/20 bg-white/10 py-2.5 pl-11 pr-11 text-[14px] text-white placeholder:text-white/45 outline-none transition-all duration-150 ease-out hover:border-white/30 focus:border-white/60 focus:bg-white/15 focus:ring-2 focus:ring-white/30"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-2 grid h-8 w-8 place-items-center rounded-lg text-white/60 transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Options: Remember & Support */}
                  <div className="flex items-center justify-between pt-0.5">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={remember}
                        disabled={loading}
                        onChange={(e) => setRemember(e.target.checked)}
                        className="mp-checkbox h-4 w-4 shrink-0 appearance-none rounded border border-white/35 bg-white/10 transition-colors checked:border-indigo-400 checked:bg-indigo-500 focus:ring-2 focus:ring-white/60"
                      />
                      <span className="text-xs font-medium text-white/80 whitespace-nowrap">
                        Remember workspace
                      </span>
                    </label>

                    <a
                      href={`mailto:${settings.email || "support@datadss.com"}`}
                      className="text-xs font-semibold text-indigo-300 hover:text-indigo-200 transition-colors whitespace-nowrap"
                    >
                      Need help?
                    </a>
                  </div>

                  {/* Validation / Auth Error */}
                  {error && (
                    <p className="text-xs text-rose-300 font-medium mt-1">
                      {error}
                    </p>
                  )}

                  {/* Submit Button */}
                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.985 }}
                    transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 font-semibold text-[15px] text-white shadow-lg shadow-indigo-950/50 transition-colors hover:bg-indigo-500 active:scale-[0.99] disabled:opacity-75 mt-3 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 h-4 animate-spin" />
                        <span>Connecting...</span>
                      </>
                    ) : (
                      <>
                        <span>Access Dashboard</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </motion.button>
                </form>
              </motion.section>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="px-6 pb-6 text-center z-10 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-white/60" />
          <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest">
            Secured by{" "}
            <a
              href="https://www.datadss.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/85 hover:text-white transition-colors underline underline-offset-2"
            >
              DATA DSS LTD
            </a>
          </p>
        </footer>
      </div>
    </main>
  );
}
