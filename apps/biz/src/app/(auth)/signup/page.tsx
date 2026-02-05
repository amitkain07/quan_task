"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, useToast } from "@spmfrontend/ui-components";
import { FcGoogle } from "react-icons/fc";
import { useSignIn, useUser, useSignUp } from "@clerk/nextjs";
import { OAuthStrategy } from "@clerk/types";
import { PiEyeSlashLight, PiEyeLight } from "react-icons/pi";
import { ArrowLeft, CircleCheck, LockKeyhole } from 'lucide-react';
import { CircleX } from 'lucide-react';
import Cookies from 'js-cookie';
import { useAuthStore } from "@/app/store";
import { apiGet } from "@/app/helper/api";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 py-12 px-4">Loading onboarding...</div>}>
      <LoginSignUpPage />
    </Suspense>
  );
}

function LoginSignUpPage() {
  const setOrgId = useAuthStore((s: any) => s.setOrgId);
  const searchParams = useSearchParams();
  const router = useRouter();
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const { isLoaded, isSignedIn, user } = useUser();
  let toast = useToast();

  const [isNoSession, setIsNoSession] = useState(false);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorEmail, setErrorEmail] = useState<string | null>(null);
  const [errorPassword, setErrorPassword] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [currentStep, setCurrentStep] = useState<
    "signup" | "login" | "create-password" | "verify-email"
  >("login");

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

  const validatePassword = (pass: string): string | null => {
    if (pass.length < 8) {
      return "Password must be at least 8 characters long";
    }
    if (!/[A-Z]/.test(pass)) {
      return "Password must contain at least 1 uppercase letter";
    }
    if (!/[0-9]/.test(pass)) {
      return "Password must contain at least 1 number";
    }
    if (pass !== confirmPassword) {
      return "Passwords do not match";
    }
    return null;
  };

  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = validateEmail(email);
    setErrorEmail(v);
    if (v) return;

    setSubmitting(true);
    try {
      const res = await fetch(
        `${
          process.env.NEXT_PUBLIC_SPMCORE_BASE_URL
        }/users/email/exists?email=${email.trim()}`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        }
      );
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          body?.message || `Verification failed with status (${res.status})`;
        toast.push({ message: msg, type: "error" });
        return;
      }

      if (body.exists) {
        toast.push({
          message: body.message || "Account with this email already exists.",
          type: "error",
        });
      } else {
        setCurrentStep("create-password");
        setPassword("");
      }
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

  const handleCreatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const isInvalid = validatePassword(password);
    setErrorPassword(isInvalid);

    if (isInvalid) return;
    setSubmitting(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/users/signup`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), password, verify_email: true }),
        }
      );

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const msg =
          body?.message || `Signup failed with status (${res.status})`;
        toast.push({ message: msg, type: "error" });
        return;
      }
      setCurrentStep("verify-email");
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
        `${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/users/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), password }),
          credentials: "include",
        }
      );

      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.push({
          message: body?.message || "Login failed",
          type: "error",
        });
        return;
      }
      if (body.data?.is_email_verified === false) {
        setCurrentStep("verify-email");
      } else if (!body?.data?.org_id) {
        router.push(`/onboarding?verifyQuery=${encodeURIComponent(JSON.stringify({ is_verified: true, email }))}`);
      } else if (body?.data?.org_id && !body?.data?.is_org_onboarded) {
        router.push(`/onboarding?verifyQuery=${encodeURIComponent(JSON.stringify({ is_verified: true, email }))}&organizationId=${encodeURIComponent(body.data.org_id)}`);
      } else {
        setOrgId(body.data.org_id);
        Cookies.set("orgId", body.data.org_id);
        Cookies.set("__org_session", body.data.token);
        await getUserData();
        router.push('proposal/list');
      }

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

  const getUserData = async () => {
    try {
      const res = await apiGet<any>(`/users/profile`)
      if(res.status === 200 && res.data.data) {
        Cookies.set("currentUser", JSON.stringify(res.data.data));
      }
    } catch (error) {
      console.error(error);
      toast.push({ message: "Unexpected error. Please try again later.", type: "error" });
    }
  }

  const handleSSO = async (provider: "google" | "microsoft" | "xero") => {
    try {
      if (!signIn || !signUp) return;
      const strategy = `oauth_${provider}` as OAuthStrategy;
      const isSignupFlow = currentStep === "signup";

      const authFn = isSignupFlow ? signUp : signIn;

      await authFn.authenticateWithRedirect({
        strategy,
        redirectUrl: `/sso-callback`,
        redirectUrlComplete: `/signup`
      });
    } catch (err: any) {
      const clerkErrors = err?.errors || err?.data?.errors;
      if (Array.isArray(clerkErrors)) {
        const alreadySignedIn = clerkErrors.find(
          (e: any) => e?.code === "session_exists"
        );
        if (alreadySignedIn) {
          if(currentStep === 'login') {
            await getUserData();
            router.push('proposal/list');
          } else {
            router.push(`/onboarding?verifyQuery=${encodeURIComponent(JSON.stringify({ is_verified: true }))}`);
          }
          return;
        }
        const invalidTransfer = clerkErrors.find((e: any) => e?.code === "account_transfer_invalid");
        if (invalidTransfer && currentStep === "signup") {
          toast.push({ 
            message: "SSO signup incomplete. Please try email/password or contact support.", 
            type: "error" 
          });
          setCurrentStep("signup");
          setEmail("");
          return;
        }
      }

      console.error("SSO redirect unexpected error:", err);
      toast.push({ message: "OAuth error occurred", type: "error" });
    }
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
    setPassword("");
    setConfirmPassword("");
    setSubmitting(false);
    setPassword("");
  };

  const openInbox = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/users/email/domain?email=${email.trim()}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" }
      });
      const body = await res.json().catch(() => ({}));
      window.open(body.url, '_blank');
    } catch (error) {
      console.warn('Error fetching email domain URL:', error);
    }
  }

  const handleResendLink = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/users/resend/verification`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() })
      });

      if(!res.ok) {
        const body = await res.json().catch(() => ({}));
        toast.push({ message: body?.message || "Resend failed", type: "error" });
        return;
      }
      toast.push({ message: "Verification link sent", type: "success" });
    } catch (error) {
      toast.push({ message: "Unexpected error. Please try again later.", type: "error" });
    }
  }

  useEffect(() => {
    if (!isLoaded) return;
    const invitedUser = searchParams.get("is_invited");
    if (isLoaded && isSignedIn && user) {
      const email = user.primaryEmailAddress?.emailAddress;
      if(email) {
        (async () => {
          const res = await fetch(
            `${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/users/email/exists?email=${email.trim()}`,
            {
              method: "GET",
              headers: { "Content-Type": "application/json" }
            })

            const body = await res.json().catch(() => ({}));
            if(!body?.data) {
              await fetch(`${process.env.NEXT_PUBLIC_SPMCORE_BASE_URL}/users/signup`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, is_sso_user: true }),
              }).then(() => {
                router.push(`/onboarding?verifyQuery=${encodeURIComponent(JSON.stringify({ is_verified: true }))}`);
              }).catch(() => {
                toast.push({ message: "Unexpected error. Please try again later.", type: "error" });
              })
            }
            if (!body?.data?.org_id) {
              router.push(`/onboarding?verifyQuery=${encodeURIComponent(JSON.stringify({ is_verified: true, email: email }))}`);
            } else if (body?.data?.org_id && !body?.data?.is_org_onboarded) {
              router.push(`/onboarding?verifyQuery=${encodeURIComponent(JSON.stringify({ is_verified: true, email: email }))}&organizationId=${encodeURIComponent(body.data.org_id)}`);
            } else {
              await getUserData();
              router.push("/proposal/list");
            }
        })();
      }
    } else if(invitedUser === "true") {
      const token = searchParams.get("token");
      const orgId = searchParams.get("org_id");
      if(token && orgId) {
        (async () => {
          setOrgId(orgId);
          Cookies.set("orgId", orgId);
          Cookies.set("__org_session", token);
          await getUserData();
          router.push('proposal/list');
        })();
      }
    } else {
      const cookieStore = Cookies.get("__session") || Cookies.get("__org_session") || Cookies.get("clerk_session");
      if (!cookieStore) {
        setIsNoSession(true);
      } else {
        router.push('/proposal/list');
      }
    }
  }, [isLoaded, isSignedIn, user]);

  const localImagePath = "/assets/login/signup-image.svg";

  return (
    isNoSession && 
    <div className="min-h-screen bg-[#F6F4FF] p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="max-h-[96vh] relative bg-gradient-to-b from-indigo-150 via-white to-indigo-300 shadow-lg border-8 border-white rounded-2xl">
        <div className="absolute inset-6 rounded-xl pointer-events-none" />

        <div className="h-full flex flex-col rounded-xl bg-[linear-gradient(180deg,#CCCCFF_-30.07%,#F1F1F8_41.13%)]">
          <div className="p-10 rounded-t-xl">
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
            style={{ backgroundImage: `url(assets/login/bg-image.png)` }}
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

      {/* right panel */}
      <div className="max-h-[96vh] p-6 shadow-lg items-center bg-white rounded-2xl flex flex-col overflow-scroll justify-between">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <img
              src="/assets/login/sole-practice-logo.svg"
              alt="logo"
            />
          </div>
          <div>
            <span className="pe-4">{currentStep == "signup" ? 'Already have an account?' : "Don't have an account?"}</span>
            <Button
              variant="outline"
              onClick={
                currentStep == "signup" ? handleLoginClick : handleSignupClick
              }
              className="px-4 h-[40px] border rounded-md text-sm bg-white hover:scale-[1.02] hover:shadow-[0px_1px_2px_0px_#375DFB14] duration-200 ease-in-out"
              type="button"
            >
              {currentStep == "signup" ? "Login" : "Sign Up"}
            </Button>
          </div>
        </div>

        <div className="w-full px-16 pt-6 pb-5">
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
                  border:
                    "1px solid rgba(228, 229, 231, 1), rgba(228, 229, 231, 0)",
                }}
              >
                {/* INNER DISC */}
                <div className="flex items-center justify-center rounded-full bg-white w-[55px] h-[55px] border-[1px] border-solid border-[#E2E4E9]">
                  {currentStep === "signup" ? (
                    <img
                      src="/assets/login/username.svg"
                      alt="username icon"
                      className="w-6 h-6"
                    />
                  ) : currentStep === "create-password" ? (
                    <img
                      src="/assets/login/password-lock.svg"
                      alt="lock icon"
                      className="w-6 h-6"
                    />
                  ) : currentStep === "verify-email" ? (
                    <img
                      src="/assets/login/verify-email.svg"
                      alt="verify icon"
                      className="w-6 h-6"
                    />
                  ) : (
                    <img
                      src="/assets/login/username.svg"
                      alt="login icon"
                      className="w-6 h-6"
                    />
                  )}
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-semibold text-slate-800">
              {currentStep === "signup"
                ? "Create Your Sole Business Account"
                : currentStep === "create-password"
                ? "Password Setup"
                : currentStep === "verify-email"
                ? "Verify Your Email Address"
                : "Sign in to your account"}
            </h2>
            <p className="text-slate-500 mt-2">
              {currentStep === "signup"
                ? "Get started by submitting email address."
                : currentStep === "create-password"
                ? "Set up a secure password to protect your account."
                : currentStep === "verify-email"
                ? <span>Check your {' '}<span className="underline text-blue-600">{email}</span>{' '}inbox for an email verification link</span>
                : "Use your email and password or continue with single sign-on."}
            </p>
          </div>

          {currentStep === "signup" ? (
            // signup form
            <form onSubmit={handleVerifyEmail} className="mt-8">
              <label className="block text-sm text-[#101520] font-[500] mb-2">
                Email Address
              </label>
              <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorEmail) setErrorEmail(null);
                    }}
                    placeholder="mail@example.com"
                    className="flex h-[40px] w-full rounded-[10px] border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 md:text-sm focus-visible:outline-none focus-visible:border-[#4D4DFF] focus-visible:shadow-[0px_0px_0px_4px_#4D4DFF33]"
                  />
              </div>

              {errorEmail && (
                <p className="text-sm text-red-600 mt-2">{errorEmail}</p>
              )}

              <div className="mt-6">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-[40px] rounded-[10px] bg-[#4646E6] text-white font-medium hover:bg-[#3f3fd1] active:scale-[0.98] transition-transform duration-150"
                >
                  {submitting ? "Processing..." : "Sign Up"}
                </button>
              </div>
            </form>
          ) : currentStep === "create-password" ? (
            // create-password form
            <form onSubmit={handleCreatePassword} className="mt-8">
              <div className="mb-4">
                <label className="block text-sm font-[500] text-[#101520] mb-2">
                  Password
                </label>
                <div className={`relative ${errorPassword ? "border-red-400" : "border-slate-200"}`}>
                  <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrorPassword(null);
                    }}
                    className={`flex h-[40px] w-full rounded-[10px] border ps-10 pe-3 py-2 text-base placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 md:text-sm focus-visible:outline-none focus-visible:border-[#4D4DFF] focus-visible:shadow-[0px_0px_0px_4px_#4D4DFF33] ${errorPassword ? "border-red-400" : "border-slate-200"}`}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {!showPassword ? (
                      <PiEyeSlashLight className="w-5 h-5" />
                    ) : (
                      <PiEyeLight className="w-5 h-5" />
                    )}
                  </button>
                </div>

                {errorPassword && !password && (
                  <p className="text-sm text-red-600 mt-1">Password is required.</p>
                )}

                {password && (
                  <div className="mt-4">
                    {(() => {
                      const rules = [
                        password.length >= 8,
                        /[A-Z]/.test(password),
                        /[0-9]/.test(password),
                      ];
                      const satisfiedCount = rules.filter(Boolean).length;
                      return (
                        <>
                          <div className="flex gap-2 mb-3">
                            {[0, 1, 2].map((i) => (
                              <div
                                key={i}
                                className={`h-[4px] flex-1 rounded-full transition-all duration-300 ${
                                  i < satisfiedCount ? satisfiedCount == 1 ? "bg-[#DF1C41]" : satisfiedCount == 2 ? "bg-[#F17B2C]" : "bg-[#38C793]" : "bg-gray-300"
                                }`}
                              />
                            ))}
                          </div>

                          {satisfiedCount === 3 ? (
                            <p className="text-sm font-medium mb-3">
                              Strong password. Your password is secure.
                            </p>
                          ) : (
                            <p className="text-sm font-medium mb-3">
                              Weak password. Must contain at least:
                            </p>
                          )}

                          <ul className="space-y-2 text-sm">
                            <li className="flex items-center gap-3">
                              {password.length >= 8 ? (
                                <CircleCheck className="w-5 h-5 text-white" fill="#38C793" />
                              ) : (
                                <CircleX className="w-5 h-5 text-white" fill="#9ca3af" />
                              )}
                              <span className={password.length >= 8 ? "text-[#38C793]" : "text-gray-500"}>
                                At least 8 characters
                              </span>
                            </li>

                            <li className="flex items-center gap-3">
                              {/[A-Z]/.test(password) ? (
                                <CircleCheck className="w-5 h-5 text-white" fill="#38C793" />
                              ) : (
                                <CircleX className="w-5 h-5 text-white" fill="#9ca3af" />
                              )}
                              <span className={/[A-Z]/.test(password) ? "text-[#38C793]" : "text-gray-500"}>
                                At least 1 uppercase
                              </span>
                            </li>

                            <li className="flex items-center gap-3">
                              {/[0-9]/.test(password) ? (
                                <CircleCheck className="w-5 h-5 text-white" fill="#38C793" />
                              ) : (
                                <CircleX className="w-5 h-5 text-white" fill="#9ca3af" />
                              )}
                              <span className={/[0-9]/.test(password) ? "text-[#38C793]" : "text-gray-500"}>
                                At least 1 number
                              </span>
                            </li>
                          </ul>
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-[500] text-[#101520] mb-2">
                  Confirmation Password
                </label>
                <div className="relative">
                  <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setErrorPassword(null);
                    }}
                    className={`flex h-[40px] w-full rounded-[10px] border ps-10 pe-3 py-2 text-base placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 md:text-sm focus-visible:outline-none focus-visible:border-[#4D4DFF] focus-visible:shadow-[0px_0px_0px_4px_#4D4DFF33] ${
                      confirmPassword && password !== confirmPassword
                        ? "border-red-500 focus:ring-red-500"
                        : "border-gray-300"
                    }`}
                    placeholder="Confirm your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {!showConfirmPassword ? (
                      <PiEyeSlashLight className="w-5 h-5" />
                    ) : (
                      <PiEyeLight className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {errorPassword && (
                <p className="text-sm text-red-600 mt-1">{errorPassword}</p>
              )}

              <div className="flex gap-3 pt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setCurrentStep("signup")}
                    className="h-[40px] flex items-center gap-2 group hover:border-[#3f3fd1] hover:text-[#3f3fd1] hover:bg-[#f8f8f8]"
                  >
                    <span className="transform transition-transform duration-200 group-hover:-translate-x-1">
                      <ArrowLeft size={14} />
                    </span>
                    Back
                  </Button>
                <button
                  type="submit"
                  disabled={submitting}
                  className={`w-full h-[40px] rounded-[10px] bg-[#4646E6] text-white font-medium hover:bg-[#3f3fd1] active:scale-[0.98] transition-transform duration-150`}
                >
                  {submitting ? "Creating..." : "Create Password"}
                </button>
              </div>
            </form>
          ) : currentStep === "verify-email" ? (
            // verify-email form
            <form onSubmit={handleCreatePassword} className="mt-8">
              
              <div className="flex gap-3 pt-6">
                <button
                  type="button"
                  onClick={openInbox}
                  className={`w-full py-3 rounded-lg bg-indigo-600 text-white font-medium`}
                >
                  Open Email
                </button>
              </div>
              <div className="flex justify-center mt-6">
                <p className="cursor-pointer" onClick={handleResendLink}>Resend Verification Email</p>
              </div>
            </form>
          ) : (
            // login form
            <form onSubmit={handleSubmit} className="mt-6">
              <label className="block text-sm text-[#101520] mb-1 font-[500]">
                Email Address
              </label>
              <div className="flex items-center gap-3">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorEmail) setErrorEmail(null);
                    }}
                    placeholder="mail@example.com"
                    className="flex h-[40px] w-full rounded-[10px] border border-input bg-background px-3 py-2 text-base file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-[#4D4DFF] focus-visible:shadow-[0px_0px_0px_4px_#4D4DFF33] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                    aria-invalid={!!errorEmail}
                    aria-describedby={errorEmail ? "email-error" : undefined}
                  />
              </div>
              {errorEmail && (
                <p id="email-error" className="text-sm text-red-600 mt-2">
                  {errorEmail}
                </p>
              )}

              <label className="block text-sm text-[#101520] mt-3 mb-1 font-[500]">
                Password
              </label>
              <div className="flex items-center gap-3">
                {/* <div
                  className={`flex-1 px-4 rounded-[12px] border ${
                    errorPassword ? "border-red-400" : "border-slate-200"
                  } flex h-[40px] w-full border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm focus-visible:border-[#0A0D14] focus-visible:outline-[#E4E5E7]`}
                >
                </div> */}
                <div className="relative w-full">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorPassword) setErrorPassword(null);
                    }}
                    placeholder="Your password"
                    className="flex h-[40px] w-full rounded-[10px] border border-input bg-background px-3 py-2 text-base file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 md:text-sm focus-visible:outline-none focus-visible:border-[#4D4DFF] focus-visible:shadow-[0px_0px_0px_4px_#4D4DFF33]"
                    aria-invalid={!!errorPassword}
                    aria-describedby={
                      errorPassword ? "password-error" : undefined
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-500 text-sm"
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

              <div className="mt-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-[40px] rounded-[10px] bg-[#4646E6] text-white font-medium hover:bg-[#3f3fd1] active:scale-[0.98] transition-transform duration-150"
                >
                  {submitting ? "Signing in..." : "Sign In"}
                </button>
              </div>
            </form>
          )}

          {(currentStep === "signup" || currentStep == "login") && (
            <>
              <div className="mt-2 text-center text-slate-400">
                {currentStep === "signup"
                  ? "Or sign up with"
                  : "Or sign in with"}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleSSO("google")}
                  className="flex items-center gap-3 justify-center border border-[#CFD2D3] rounded-[12px] px-3 h-[40px] bg-white hover:bg-[#F9F9F9] hover:scale-[1.02] duration-200"
                  type="button"
                >
                  <FcGoogle size={25} />
                  <span className="text-sm font-[500]">Continue with Google</span>
                </button>

                <button
                  onClick={() => handleSSO("xero")}
                  className="flex items-center gap-3 justify-center border border-[#CFD2D3] rounded-[12px] px-3 h-[40px] bg-white hover:bg-[#F9F9F9] hover:scale-[1.02] duration-200"
                  type="button"
                >
                  <img
                    src="/assets/login/xero.svg"
                    alt="Microsoft"
                    className="w-5 h-5"
                  />
                  <span className="text-sm font-[500]">Continue with Xero</span>
                </button>

                <button
                  onClick={() => handleSSO("microsoft")}
                  className="flex items-center gap-3 justify-center border border-[#CFD2D3] rounded-[12px] px-3 h-[40px] bg-white hover:bg-[#F9F9F9] hover:scale-[1.02] duration-200"
                  type="button"
                >
                  <img
                    src="/assets/login/ms_outlook.svg"
                    alt="Microsoft"
                    className="w-5 h-5"
                  />
                  <span className="text-sm font-[500]">Continue with Microsoft</span>
                </button>

                <button
                  // onClick={() => handleSSO("xero")}
                  className="flex items-center gap-3 justify-center border border-[#CFD2D3] rounded-[12px] px-3 h-[40px] bg-white hover:bg-[#F9F9F9] hover:scale-[1.02] duration-200"
                  type="button"
                >
                  <img
                    src="/assets/login/intuit.svg"
                    alt="Intuit"
                    className="w-5 h-5"
                  />
                  <span className="text-sm font-[500]">Continue with Intuit</span>
                </button>

                <div />
              </div>
            </>
          )}
        </div>
        <div className="w-full flex justify-between">
          <div className="text-dark text-sm">Sole Practice © 2025</div>
          <div className="flex gap-4 text-sm text-dark">
            <a className="" href="#">
              Contact
            </a>
            <hr className="border h-5" />
            <a className="" href="#">
              Privacy
            </a>
            <hr className="border h-5" />
            <a className="" href="#">
              Terms
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
