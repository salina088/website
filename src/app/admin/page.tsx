"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberDevice, setRememberDevice] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((res) => {
        if (res.ok) router.replace("/admin/dashboard");
      })
      .catch(() => {});
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          key: password.trim(),
          rememberDevice,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "Invalid credentials.");
        return;
      }

      router.replace("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between px-6 py-6">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <Link href="/" className="hover:text-slate-900">
          ← Back to SynthBit
        </Link>
        <Link href="/contact" className="hover:text-slate-900">
          Need support? Contact Tech Team
        </Link>
      </div>

      <div className="w-full max-w-md mx-auto my-8">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
          <div className="text-center mb-6">
            <div className="flex justify-center">
              <img
                src="/images/synthbit-logo.jpg"
                alt="SynthBit Group Pvt. Ltd. logo"
                className="h-12 w-auto object-contain mix-blend-multiply"
              />
            </div>

            <span className="inline-block mt-4 text-[10px] font-semibold tracking-wider uppercase text-[#03203D] bg-slate-100 px-2.5 py-1 rounded">
              Admin Portal
            </span>

            <h1 className="text-2xl font-bold text-[#03203D] mt-3">
              Sign in to SynthBit Admin
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Access your SynthBit dashboard
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin email"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#639CC5]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-medium text-slate-700"
                >
                  Password / Admin Key
                </label>
                <span className="text-[11px] text-slate-400">
                  Uses ADMIN_DASHBOARD_KEY
                </span>
              </div>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#639CC5]"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberDevice}
                onChange={(e) => setRememberDevice(e.target.checked)}
                className="rounded border-slate-300"
              />
              Remember this device for 30 days
            </label>

            {error && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-[#03203D] hover:bg-[#0a3561] text-white text-sm font-medium transition disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In to Dashboard →"}
            </button>
          </form>

          <p className="text-[11px] text-center text-slate-400 mt-5">
            Authorized access only. By logging in, you agree to SynthBit security policies.
          </p>
        </div>
      </div>

      <p className="text-center text-xs text-slate-400">
        © 2026 SynthBit Group Pvt. Ltd. All rights reserved.
      </p>
    </div>
  );
}