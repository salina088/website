"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Lock,
  Mail,
  Eye,
  EyeOff,
} from "lucide-react";

function getSafeNextPath(nextParam: string | null): string {
  if (!nextParam) return "/admin/dashboard";
  if (nextParam.startsWith("/admin/dashboard") && !nextParam.startsWith("//")) {
    return nextParam;
  }
  return "/admin/dashboard";
}

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeNextPath(searchParams.get("next"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          key: password.trim(),
          rememberDevice,
          next: nextPath,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "Invalid credentials.");
        return;
      }

      const target = getSafeNextPath(data?.redirectTo ?? nextPath);
      router.replace(target);
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="sb-login-root relative flex min-h-screen flex-col justify-between overflow-x-clip px-4 py-6 text-[#03203D] sm:px-10 sm:py-8">
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600;1,700&display=swap"
      />
      <style>{`
        .sb-login-root {
          font-family: 'Manrope', sans-serif;
          background:
            radial-gradient(circle at 12% 18%, rgba(99, 156, 197, 0.34), transparent 44%),
            radial-gradient(circle at 88% 12%, rgba(43, 99, 142, 0.24), transparent 42%),
            radial-gradient(circle at 75% 88%, rgba(3, 32, 61, 0.14), transparent 48%),
            linear-gradient(160deg, #e7f1fb 0%, #f5f9fd 48%, #ffffff 100%);
        }

        .sb-login-serif {
          font-family: 'Cormorant Garamond', serif;
        }

        @keyframes sbLoginFloat {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(-16px, 20px, 0) scale(1.06); }
        }

        @keyframes sbLoginShine {
          0% { transform: translateX(-140%) skewX(-22deg); }
          100% { transform: translateX(260%) skewX(-22deg); }
        }

        .sb-login-orb {
          animation: sbLoginFloat 10s ease-in-out infinite;
        }

        .sb-login-card {
          position: relative;
          background: rgba(255, 255, 255, 0.94);
          backdrop-filter: blur(18px);
          border-radius: 14px 44px 14px 44px;
          box-shadow:
            0 30px 70px -28px rgba(3, 32, 61, 0.35),
            0 0 0 1px rgba(99, 156, 197, 0.28),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
        }

        .sb-login-btn {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #03203d 0%, #1b4f7c 52%, #639cc5 125%);
          box-shadow: 0 18px 34px -14px rgba(3, 32, 61, 0.65);
        }

        .sb-login-btn::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 45%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.38), transparent);
          opacity: 0;
          pointer-events: none;
        }

        .sb-login-btn:hover::after {
          opacity: 1;
          animation: sbLoginShine 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .sb-field-box {
          transition:
            border-color 0.22s ease,
            box-shadow 0.22s ease,
            background-color 0.22s ease,
            transform 0.22s ease;
        }

        .sb-field-box:hover {
          border-color: rgba(43, 99, 142, 0.55);
          background-color: #ffffff;
        }

        .sb-field-box:focus-within {
          border-color: #03203d;
          background-color: #ffffff;
          box-shadow:
            0 12px 26px -14px rgba(3, 32, 61, 0.32),
            0 0 0 4px rgba(99, 156, 197, 0.26);
          transform: translateY(-2px);
        }
      `}</style>

      {/* Ambient orbs */}
      <div
        aria-hidden="true"
        className="sb-login-orb pointer-events-none absolute -right-28 top-12 h-96 w-96 rounded-full bg-[#639CC5]/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="sb-login-orb pointer-events-none absolute -left-28 bottom-12 h-96 w-96 rounded-full bg-[#03203D]/15 blur-3xl"
        style={{ animationDelay: "-5s" }}
      />

      {/* Top Navigation */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#639CC5]/35 bg-white/90 px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#03203D] shadow-sm backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#03203D]/40 hover:bg-white sm:text-sm"
        >
          <span>← Back to SynthBit</span>
        </Link>

        <Link
          href="/contact"
          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#639CC5]/25 bg-white/70 px-4 py-2.5 text-xs font-bold text-[#2B638E] transition hover:border-[#639CC5]/45 hover:bg-white hover:text-[#03203D] sm:text-sm"
        >
          <Sparkles className="h-4 w-4" />
          <span>Need support? Contact Tech Team</span>
        </Link>
      </div>

      {/* Main Editorial Auth Card */}
      <div className="relative z-10 mx-auto my-8 w-full max-w-lg">
        <div className="sb-login-card p-7 sm:p-11">
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="inline-flex items-center justify-center rounded-2xl border border-[#639CC5]/25 bg-[#F4F8FB] px-6 py-3.5 shadow-inner">
              <img
                src="/images/synthbit-logo.jpg"
                alt="SynthBit Group Pvt. Ltd. logo"
                className="block h-12 w-auto object-contain mix-blend-multiply"
              />
            </div>

            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#639CC5]/35 bg-gradient-to-r from-[#E6F1FB] to-[#F5FAFF] px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.24em] text-[#1B4F7C]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#03203D]" />
              <span>Admin Portal</span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.045em] text-[#03203D] sm:text-[2.45rem] sm:leading-[1.05]">
              Sign in to{" "}
              <span className="sb-login-serif block italic text-[1.16em] font-bold text-[#2B638E] sm:inline">
                SynthBit
              </span>
            </h1>

            <p className="mx-auto mt-2.5 max-w-sm text-sm font-medium leading-relaxed text-[#4A657D]">
              Command center for CMS publishing, client inquiries, and live site
              operations.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-2 flex items-center justify-between text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#2B638E]"
              >
                <span>Email Address</span>
              </label>
              <div className="sb-field-box flex items-center gap-3 rounded-2xl border border-[#639CC5]/35 bg-[#F4F8FB]/90 px-4 py-3 shadow-[0_6px_18px_-14px_rgba(3,32,61,0.35)]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E4F0FA] text-[#1B4F7C]">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@synthbit.com"
                  className="w-full bg-transparent text-[15px] font-semibold text-[#03203D] placeholder:font-medium placeholder:text-[#03203D]/35 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <label
                  htmlFor="admin-password"
                  className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#2B638E]"
                >
                  Password / Admin Key
                </label>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#639CC5]/30 bg-[#EAF3FC] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1B4F7C]">
                  Key Auth
                </span>
              </div>
              <div className="sb-field-box flex items-center gap-3 rounded-2xl border border-[#639CC5]/35 bg-[#F4F8FB]/90 px-4 py-3 shadow-[0_6px_18px_-14px_rgba(3,32,61,0.35)]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E4F0FA] text-[#1B4F7C]">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-transparent text-[15px] font-semibold text-[#03203D] placeholder:font-medium placeholder:text-[#03203D]/35 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#4A657D] transition hover:bg-[#EAF3FC] hover:text-[#03203D]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[#639CC5]/20 bg-[#F4F8FB]/70 px-4 py-3 text-sm font-semibold text-[#03203D]/80 transition hover:bg-[#EAF3FC]/70">
              <input
                type="checkbox"
                checked={rememberDevice}
                onChange={(e) => setRememberDevice(e.target.checked)}
                className="h-4 w-4 rounded border-[#639CC5]/50 accent-[#03203D]"
              />
              <span>Remember this device for 30 days</span>
            </label>

            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="sb-login-btn group inline-flex w-full cursor-pointer items-center justify-center gap-3 rounded-full px-7 py-4 text-sm font-extrabold tracking-[0.04em] text-white transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
            >
              <span>{loading ? "Signing in..." : "Sign In to Dashboard"}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </form>

          <div className="mt-7 border-t border-[#639CC5]/20 pt-5 text-center">
            <p className="text-xs font-medium leading-relaxed text-[#4A657D]">
              Authorized access only. By logging in, you agree to SynthBit
              security policies.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <p className="relative z-10 text-center text-xs font-semibold tracking-wide text-[#4A657D]">
        © 2026 SynthBit Group Pvt. Ltd. All rights reserved.
      </p>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={null}>
      <AdminLoginForm />
    </Suspense>
  );
}