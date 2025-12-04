"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "../../../../../../libs/ui-components/src/components/ui/ToastProvider";

export default function SignInPage() {
  const router = useRouter();
  const toast = (() => {
    try {
      return useToast();
    } catch {
      return { push: (_: any) => {} };
    }
  })();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorEmail, setErrorEmail] = useState<string | null>(null);
  const [errorPassword, setErrorPassword] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validateEmail = (v: string) => {
    const raw = v.trim();
    if (!raw) return "Email address is required.";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(raw)) return "Please enter a valid email address.";
    return null;
  };

  const validatePassword = (v: string) => {
    if (!v || v.length === 0) return "Password is required.";
    // (Optional) add password complexity check if needed
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const eErr = validateEmail(email);
    const pErr = validatePassword(password);
    setErrorEmail(eErr);
    setErrorPassword(pErr);
    if (eErr || pErr) return;

    setLoading(true);
    try {
      // POST to your backend login endpoint
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
        credentials: "include", // allow cookies (if server sets session cookie)
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        // map server-provided field errors (if any)
        if (body?.field === "email") {
          setErrorEmail(body.message || "Invalid email");
        } else if (body?.field === "password") {
          setErrorPassword(body.message || "Invalid password");
        } else {
          toast.push({ message: body?.message || "Login failed", type: "error" });
        }
        return;
      }

      // Success — server should set session cookie or return a nextUrl
      const body = await res.json().catch(() => ({}));
      toast.push({ message: "Signed in successfully", type: "success" });

      // If backend returns a nextUrl redirect there; otherwise push to dashboard
      const next = body?.nextUrl || "/dashboard";
      router.push(next);
    } catch (err) {
      console.error("Login error", err);
      toast.push({ message: "Unexpected error. Try again later.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleSSO = (provider: "google" | "microsoft" | "xero") => {
    toast.push({ message: `Redirecting to ${provider}…`, type: "info" });
    // backend should handle Clerk/OAuth initiation and redirect to provider
    window.location.href = `/api/auth/oauth/${provider}`;
  };

  // Use the marketing image you uploaded — developer note: this local path will be transformed to a served URL.
  const marketingImage = "/login-image.png";

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-7xl w-full bg-white rounded-2xl shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* marketing side */}
        <div className="relative bg-gradient-to-b from-indigo-50 via-white to-indigo-100 p-8">
          <div className="absolute inset-6 rounded-xl border-2 border-white/60 pointer-events-none" />
          <div className="h-full flex flex-col justify-between">
            <div>
              <h1 className="text-4xl font-semibold text-slate-800 mb-4">Welcome back</h1>
              <p className="text-slate-500 max-w-md">Sign in to continue to Sole and manage your clients, jobs, and billing.</p>
            </div>

            <div className="mt-6 h-full">
              <div className="rounded-lg overflow-hidden bg-white p-4 shadow-md h-full">
                <div className="w-full h-full relative bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
                  <img
                    src={marketingImage}
                    alt="marketing"
                    style={{ objectFit: "cover", width: "100%", height: "100%" }}
                    onError={(e) => {
                      const img = e.currentTarget as HTMLImageElement;
                      img.style.display = "none";
                      const parent = img.parentElement;
                      if (parent && !parent.querySelector(".placeholder")) {
                        const ph = document.createElement("div");
                        ph.className = "placeholder";
                        ph.textContent = "Marketing preview";
                        ph.style.color = "#6b7280";
                        ph.style.fontSize = "14px";
                        ph.style.display = "flex";
                        ph.style.alignItems = "center";
                        ph.style.justifyContent = "center";
                        ph.style.width = "100%";
                        ph.style.height = "100%";
                        parent.appendChild(ph);
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* sign-in panel */}
        <div className="p-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white shadow flex items-center justify-center">S</div>
              <div className="text-slate-700 font-medium">Sole <span className="text-indigo-500">Practice</span></div>
            </div>

            <div>
              <button onClick={() => router.push("/signup")} className="px-4 py-2 border rounded-md text-sm bg-white" type="button">
                Sign Up
              </button>
            </div>
          </div>

          <div className="mt-12 max-w-md">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-white shadow mx-auto mb-4 flex items-center justify-center">🔐</div>
              <h2 className="text-2xl font-semibold text-slate-800">Sign in to your account</h2>
              <p className="text-slate-500 mt-2">Use your email and password or continue with single sign-on.</p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8">
              <label className="block text-sm text-slate-600 mb-2">Email Address</label>
              <div className="flex items-center gap-3">
                <div className={`flex-1 px-4 py-3 rounded-lg border ${errorEmail ? "border-red-400" : "border-slate-200"} focus-within:ring-2 focus-within:ring-indigo-300`}>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorEmail) setErrorEmail(null);
                    }}
                    placeholder="mail@example.com"
                    className="w-full bg-transparent outline-none"
                    aria-invalid={!!errorEmail}
                    aria-describedby={errorEmail ? "email-error" : undefined}
                  />
                </div>
              </div>
              {errorEmail && (
                <p id="email-error" className="text-sm text-red-600 mt-2">
                  {errorEmail}
                </p>
              )}

              <label className="block text-sm text-slate-600 mt-4 mb-2">Password</label>
              <div className="flex items-center gap-3">
                <div className={`flex-1 px-4 py-3 rounded-lg border ${errorPassword ? "border-red-400" : "border-slate-200"} focus-within:ring-2 focus-within:ring-indigo-300 flex items-center`}>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorPassword) setErrorPassword(null);
                    }}
                    placeholder="Your password"
                    className="w-full bg-transparent outline-none"
                    aria-invalid={!!errorPassword}
                    aria-describedby={errorPassword ? "password-error" : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="ml-2 text-sm text-slate-500"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>
              {errorPassword && (
                <p id="password-error" className="text-sm text-red-600 mt-2">
                  {errorPassword}
                </p>
              )}

              <div className="mt-6">
                <button type="submit" disabled={loading} className="w-full py-3 rounded-lg bg-indigo-600 text-white font-medium">
                  {loading ? "Signing in..." : "Sign In"}
                </button>
              </div>
            </form>

            <div className="mt-6 text-center text-slate-400">Or sign in with</div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button onClick={() => handleSSO("google")} className="flex items-center gap-3 justify-center border rounded-lg px-3 py-2 bg-white" type="button">
                <img src="/assets/google.svg" alt="Google" className="w-5 h-5" />
                <span className="text-sm">Google</span>
              </button>

              <button onClick={() => handleSSO("microsoft")} className="flex items-center gap-3 justify-center border rounded-lg px-3 py-2 bg-white" type="button">
                <img src="/assets/microsoft.svg" alt="Microsoft" className="w-5 h-5" />
                <span className="text-sm">Microsoft</span>
              </button>

              <button onClick={() => handleSSO("xero")} className="flex items-center gap-3 justify-center border rounded-lg px-3 py-2 bg-white" type="button">
                <img src="/assets/xero.svg" alt="Xero" className="w-5 h-5" />
                <span className="text-sm">Xero</span>
              </button>

              <div />
            </div>

            <div className="mt-8 text-slate-400 text-sm">Sole Practice © 2025</div>
            <div className="mt-2 flex gap-4 text-sm text-slate-400">
              <a className="underline" href="#">
                Contact
              </a>
              <a className="underline" href="#">
                Privacy
              </a>
              <a className="underline" href="#">
                Terms
              </a>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
}
