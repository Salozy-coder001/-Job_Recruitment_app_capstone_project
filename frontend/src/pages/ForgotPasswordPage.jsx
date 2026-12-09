import React, { useState } from "react";
import { Link } from "react-router-dom";
import { MainLayout } from "../layouts/MainLayout";
import { apiRequest } from "../services/api";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState(1);
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);

  async function requestReset(e) {
    e.preventDefault();
    setError(null);
    try {
      const data = await apiRequest("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      if (data.demoResetToken) setToken(data.demoResetToken);
      setNotice(data.message);
      setStep(2);
    } catch (err) {
      setError(err.message);
    }
  }

  async function submitReset(e) {
    e.preventDefault();
    setError(null);
    try {
      const data = await apiRequest("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, newPassword }),
      });
      setNotice(data.message);
      setStep(3);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <MainLayout>
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-4">
          <h1 className="text-xl font-bold text-slate-900">Reset Password</h1>
          {notice && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">
              {notice}
            </div>
          )}
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
              {error}
            </div>
          )}

          {step === 1 && (
            <form onSubmit={requestReset} className="space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your account email"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#464feb] py-2.5 text-sm font-semibold text-white"
              >
                Generate Reset Token
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={submitReset} className="space-y-3">
              <input
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Reset token"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
              />
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (6+ chars)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#464feb] py-2.5 text-sm font-semibold text-white"
              >
                Update Password
              </button>
            </form>
          )}

          {step === 3 && (
            <Link
              to="/login"
              className="block w-full rounded-xl bg-[#464feb] py-2.5 text-center text-sm font-semibold text-white"
            >
              Return to Sign In
            </Link>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
