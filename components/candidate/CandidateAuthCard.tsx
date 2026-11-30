"use client";

import React, { useState } from "react";
import clsx from "clsx";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  MailCheck,
  RefreshCw,
} from "lucide-react";

const DEFAULT_EMAIL = "sasekani.m@alum.shaper.co.za";

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function CandidateAuthCard() {
  const [screen, setScreen] = useState<"input" | "confirmation">("input");
  const [email, setEmail] = useState<string>(DEFAULT_EMAIL);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [resentNotification, setResentNotification] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      setError("Please enter your registered email address.");
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      setError("Please enter a valid email address (e.g. name@alum.shaper.co.za).");
      return;
    }

    setError("");
    setIsLoading(true);

    // Simulate magic link authentication network call
    setTimeout(() => {
      setIsLoading(false);
      setScreen("confirmation");
    }, 700);
  };

  const handleResend = () => {
    setResentNotification(true);
    setTimeout(() => {
      setResentNotification(false);
    }, 3500);
  };

  return (
    <div className="w-full max-w-[440px] bg-white rounded-2xl shadow-[0_12px_45px_rgba(2,24,59,0.08)] border border-slate-100 p-8 sm:p-10 transition-all duration-300">
      {/* 1. Brand Header */}
      <div className="text-center">
        <h1 className="text-[15px] font-extrabold tracking-[0.16em] text-[#02183B] uppercase">
          SHAPER TALENT
        </h1>
        <p className="text-[10px] font-bold tracking-[0.2em] text-[#C8102E] uppercase mt-1">
          CANDIDATE PORTAL
        </p>
      </div>

      {screen === "input" ? (
        /* 2A. Input Screen */
        <div>
          {/* Welcome Text */}
          <div className="mt-6 text-center">
            <h2 className="text-[22px] font-extrabold text-[#02183B] tracking-tight">
              Welcome Back
            </h2>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed max-w-[320px] mx-auto">
              Sign in to access your verified candidate Portal.
            </p>
          </div>

          {/* Divider */}
          <div className="relative my-6 flex items-center justify-center">
            <div className="border-t border-slate-200/90 w-full" />
            <span className="absolute bg-white px-3 text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
              SIGN IN WITH EMAIL
            </span>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="candidate-email"
                className="block text-xs font-semibold text-[#02183B] mb-1.5"
              >
                Registered Email
              </label>
              <div className="relative">
                <Mail className="size-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="candidate-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="sasekani.m@alum.shaper.co.za"
                  className={clsx(
                    "w-full bg-[#F4F5F8] rounded-lg pl-10 pr-3.5 py-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none transition-colors",
                    error
                      ? "border border-[#C8102E] focus:ring-1 focus:ring-[#C8102E]"
                      : "border border-slate-200/80 focus:border-[#02183B] focus:ring-1 focus:ring-[#02183B]"
                  )}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "email-error" : undefined}
                  autoComplete="email"
                />
              </div>

              {error && (
                <div
                  id="email-error"
                  className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#C8102E] font-medium"
                >
                  <AlertCircle className="size-3.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            {/* Remember for 30 days */}
            <div className="flex items-center gap-2 pt-0.5">
              <input
                id="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="size-4 rounded border-slate-300 text-[#02183B] focus:ring-[#02183B] cursor-pointer"
              />
              <label
                htmlFor="remember-me"
                className="text-xs text-slate-600 cursor-pointer select-none"
              >
                Remember for 30 days
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#02183B] hover:bg-[#032356] active:bg-[#01122a] text-white font-bold text-xs py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed shadow-xs"
            >
              {isLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin text-white" />
                  <span>Sending Magic Link...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Portal</span>
                  <ArrowRight className="size-3.5" />
                </>
              )}
            </button>
          </form>
        </div>
      ) : (
        /* 2B. Confirmation / Magic Link Sent Screen */
        <div className="mt-5 text-center">
          <div className="size-14 rounded-full bg-[#EBF3FC] text-[#02183B] flex items-center justify-center mx-auto ring-6 ring-[#F1F7FD]">
            <MailCheck className="size-7 text-[#02183B]" />
          </div>

          <h2 className="text-[20px] font-extrabold text-[#02183B] tracking-tight mt-4">
            Check your inbox
          </h2>

          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            We sent a secure magic login link to:
          </p>

          <div className="my-2.5 inline-block bg-[#F4F6F9] border border-slate-200/90 rounded-md px-3.5 py-1.5 text-xs font-bold text-[#02183B] break-all">
            {email.trim() || DEFAULT_EMAIL}
          </div>

          <p className="text-[11.5px] text-slate-500 leading-relaxed max-w-[320px] mx-auto">
            Click the link in your email to sign in directly without a password. The link will expire in 15 minutes.
          </p>

          {/* Resent Notification banner */}
          {resentNotification && (
            <div className="mt-3.5 bg-emerald-50 border border-emerald-200 rounded-md p-2.5 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-emerald-800">
              <CheckCircle2 className="size-3.5 text-emerald-600" />
              <span>A fresh magic link has been sent to your inbox!</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={handleResend}
              className="w-full bg-[#02183B] hover:bg-[#032356] text-white font-bold text-xs py-3 px-4 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs"
            >
              <RefreshCw className="size-3.5" />
              <span>Resend magic link</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setScreen("input");
                setResentNotification(false);
              }}
              className="text-[11px] text-slate-500 hover:text-[#02183B] hover:underline cursor-pointer block mx-auto pt-1 font-medium"
            >
              ← Use a different email address
            </button>
          </div>
        </div>
      )}

      {/* 3. Card Footer */}
      <div className="mt-8 pt-5 border-t border-slate-100 text-center">
        <p className="text-[11px] text-slate-500 leading-relaxed">
          Trouble accessing your account? Contact{" "}
          <span className="font-bold text-[#02183B]">Shaper</span>
          <br className="hidden sm:inline" /> or email{" "}
          <a
            href="mailto:admissions@shaper.co.za?subject=Candidate%20Portal%20Access%20Issue"
            className="text-[#C8102E] font-medium hover:underline"
          >
            admissions@shaper.co.za
          </a>
        </p>
      </div>
    </div>
  );
}
