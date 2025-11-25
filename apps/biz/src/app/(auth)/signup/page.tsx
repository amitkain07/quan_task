"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, useToast } from "@spmfrontend/ui-components";
import { FcGoogle } from "react-icons/fc";
import { PiMicrosoftOutlookLogoThin } from "react-icons/pi";

export default function LoginPage() {
  const router = useRouter();
  let toast;
  try {
    toast = useToast();
  } catch (e) {
    toast = { push: (_: any) => {} };
  }

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [password, setPassword] = useState("");
  const [errorEmail, setErrorEmail] = useState<string | null>(null);
  const [errorPassword, setErrorPassword] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [currentStep, setCurrentStep] = useState<
    "signup" | "login" | "create-password"
  >("signup");

  const validateEmail = (v: string) => {
    const raw = v.trim();
    if (!raw) {
      return "Email address is required.";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(raw)) {
      return "Email address must include ‘@’ and domain, e.g., user@domain.com.";
    }
    return null;
  };

  const validatePassword = (v: string) => {
    if (!v || v.length === 0) return "Password is required.";
    return null;
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = validateEmail(email);
    setErrorEmail(v);
    if (v) return;

    setSubmitting(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL}/users/signup`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim() }),
        }
      );

      if (!res.ok) {
        debugger;
        const body = await res.json().catch(() => ({}));
        const msg =
          body?.message || `Signup failed with status (${res.status})`;
        toast.push({ message: msg, type: "error" });
        return;
      }
      router.push("/create-password");
    } catch (err) {
      console.error(err);
      toast.push({
        message: "Unexpected error. Please try again later.",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setSubmitting(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL}/users/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), password }),
          credentials: "include",
        }
      );

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        toast.push({
          message: body?.message || "Login failed",
          type: "error",
        });
        return;
      }

      router.push("/dashboard");
    } catch (err) {
      console.error("Login error", err);
      toast.push({
        message: "Unexpected error. Try again later.",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSSO = (provider: "google" | "microsoft" | "xero") => {
    toast.push({ message: `Redirecting to ${provider}...`, type: "info" });
    window.location.href = `${process.env.NEXT_PUBLIC_BASE_URL}/auth/oauth/${provider}`;
  };

  const handleLoginClick = () => {
    setCurrentStep("login");
    setErrorEmail(null);
    setErrorPassword(null);
    setEmail("");
    setPassword("");
    setSubmitting(false);
  };

  const handleSignupClick = () => {
    setCurrentStep("signup");
    setErrorEmail(null);
    setEmail("");
    setSubmitting(false);
  };

  const localImagePath = "/assests/login/login-image.png";

  return (
    <div className="min-h-screen bg-[#F6F4FF] p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="max-h-[96vh] relative bg-gradient-to-b from-indigo-150 via-white to-indigo-300 shadow-lg border-8 border-white rounded-2xl">
        <div className="absolute inset-6 rounded-xl pointer-events-none" />

        <div className="h-full flex flex-col">
          <div className="p-10">
            <h1 className="text-4xl font-semibold text-slate-800 mb-4">
              Join thousands of practices streamlining their workflow with Sole.
            </h1>
            <p className="text-slate-500 max-w-md">
              Manage your clients, services, and operations all in one simple
              platform.
            </p>
          </div>

          <div
            className="w-full relative overflow-hidden"
            style={{ backgroundImage: `url(/assests/login/bg-image.png)` }}
          >
            <img
              src={localImagePath}
              alt="marketing"
              className="object-cover w-[48vw] float-right"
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

      {/* sign up panel */}
      <div className="max-h-[96vh] p-6 shadow-lg items-center bg-white rounded-2xl flex flex-col">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white shadow flex items-center justify-center">
              S
            </div>
            <div className="text-slate-700 font-medium">
              Sole <span className="text-indigo-500">Practice</span>
            </div>
          </div>
          <div>
            <span className="pe-4">Already have an account?</span>
            <Button
              variant="outline"
              onClick={
                currentStep == "signup" ? handleLoginClick : handleSignupClick
              }
              className="px-4 py-2 border rounded-md text-sm bg-white"
              type="button"
            >
              {currentStep == "signup" ? "Login" : "Sign Up"}
            </Button>
          </div>
        </div>

        <div className="mt-12 max-w-md">
          <div className="text-center">
            <div className="mx-auto mb-4 flex items-center justify-center">
              {/* OUTER RING */}
              <div
                className="relative flex items-center justify-center rounded-full w-24 h-24 login-gradient-block"
                style={{
                  background: `
                    linear-gradient(to bottom,
                      rgba(247, 248, 248, 1) 0%,
                      rgba(229, 231, 235, 0.48) 100%
                    )
                  `,
                  border: "1px solid rgba(228, 229, 231, 1), rgba(228, 229, 231, 0)",
                }}
              >
                {/* INNER DISC */}
                <div className="flex items-center justify-center rounded-full bg-white w-[55px] h-[55px] border-[1px] border-solid border-[#E2E4E9]">
                  {/* THE PERSON ICON (no extra wrapper div) */}
                  <svg
                    width="32"
                    height="32"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M12 12.5C14.4853 12.5 16.5 10.4853 16.5 8C16.5 5.51472 14.4853 3.5 12 3.5C9.51472 3.5 7.5 5.51472 7.5 8C7.5 10.4853 9.51472 12.5 12 12.5Z"
                      fill="#1A1F36"
                      opacity="0.9"
                    />
                    <path
                      d="M4 20.5C4 16.9101 7.13401 14 11 14H13C16.866 14 20 16.9101 20 20.5V21H4V20.5Z"
                      fill="#1A1F36"
                      opacity="0.85"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-semibold text-slate-800">
              {currentStep === "signup"
                ? "Create Your Sole Business Account"
                : "Sign in to your account"}
            </h2>
            <p className="text-slate-500 mt-2">
              {currentStep === "signup"
                ? "Get started by submitting email address."
                : "Use your email and password or continue with single sign-on."}
            </p>
          </div>

          {currentStep === "signup" ? (
            <form onSubmit={handleEmailSubmit} className="mt-8">
              <label className="block text-sm text-slate-600 mb-2">
                Email Address
              </label>
              <div className="flex items-center gap-3">
                <div
                  className={`flex-1 px-4 py-3 rounded-lg border ${
                    errorEmail ? "border-red-400" : "border-slate-200"
                  } focus-within:ring-2 focus-within:ring-indigo-300`}
                >
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorEmail) setErrorEmail(null);
                    }}
                    placeholder="mail@example.com"
                    className="w-full bg-transparent outline-none"
                  />
                </div>
              </div>

              {errorEmail && (
                <p className="text-sm text-red-600 mt-2">{errorEmail}</p>
              )}

              <div className="mt-6">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-lg bg-indigo-600 text-white font-medium"
                >
                  {submitting ? "Processing..." : "Sign Up"}
                </button>
              </div>
            </form>
          ) : (
            // login form
            <form onSubmit={handleSubmit} className="mt-8">
              <label className="block text-sm text-slate-600 mb-2">
                Email Address
              </label>
              <div className="flex items-center gap-3">
                <div
                  className={`flex-1 px-4 py-3 rounded-lg border ${
                    errorEmail ? "border-red-400" : "border-slate-200"
                  } focus-within:ring-2 focus-within:ring-indigo-300`}
                >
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

              <label className="block text-sm text-slate-600 mt-4 mb-2">
                Password
              </label>
              <div className="flex items-center gap-3">
                <div
                  className={`flex-1 px-4 py-3 rounded-lg border ${
                    errorPassword ? "border-red-400" : "border-slate-200"
                  } focus-within:ring-2 focus-within:ring-indigo-300 flex items-center`}
                >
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
                    aria-describedby={
                      errorPassword ? "password-error" : undefined
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="ml-2 text-sm text-slate-500"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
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
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-lg bg-indigo-600 text-white font-medium"
                >
                  {submitting ? "Signing in..." : "Sign In"}
                </button>
              </div>
            </form>
          )}

          {(currentStep === "signup" || currentStep == "login") && (
            <>
              <div className="mt-6 text-center text-slate-400">
                {currentStep === "signup"
                  ? "Or sign up with"
                  : "Or sign in with"}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleSSO("google")}
                  className="flex items-center gap-3 justify-center border rounded-lg px-3 py-2 bg-white"
                  type="button"
                >
                  <FcGoogle size={25} />
                  <span className="text-sm">Continue with Google</span>
                </button>

                <button
                  onClick={() => handleSSO("microsoft")}
                  className="flex items-center gap-3 justify-center border rounded-lg px-3 py-2 bg-white"
                  type="button"
                >
                  <PiMicrosoftOutlookLogoThin size={25} color="blue" />
                  <span className="text-sm">Continue with Microsoft</span>
                </button>

                <button
                  onClick={() => handleSSO("xero")}
                  className="flex items-center gap-3 justify-center border rounded-lg px-3 py-2 bg-white"
                  type="button"
                >
                  <img src="/assets/xero.svg" alt="Xero" className="w-5 h-5" />
                  <span className="text-sm">Continue with Xero</span>
                </button>

                <button
                  onClick={() => handleSSO("xero")}
                  className="flex items-center gap-3 justify-center border rounded-lg px-3 py-2 bg-white"
                  type="button"
                >
                  <img src="/assets/xero.svg" alt="Xero" className="w-5 h-5" />
                  <span className="text-sm">Continue with Xero</span>
                </button>

                <div />
              </div>
            </>
          )}

          <div className="flex">
            <div className="mt-8 text-slate-400 text-sm">
              Sole Practice © 2025
            </div>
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
