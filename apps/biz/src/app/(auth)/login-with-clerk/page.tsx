"use client";

import React, { useState } from "react";
import { SignInButton, SignUpButton } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const raw = typeof email === "string" ? email.trim() : "";
    if (!raw) {
      alert("Please enter a valid email address.");
      return;
    }

    // basic client-side email sanity check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(raw)) {
      alert("Please enter a valid email address.");
      return;
    }

    const encoded = encodeURIComponent(raw);
    setSubmitting(true);
    try {
      await router.push(`/sign-up?email=${encoded}`);
    } catch (err) {
      console.error("Navigation error:", err);
      alert("Unable to open sign-up page. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // marketing asset in `public/marketing.png` and using `/marketing.png`.
  const localImagePath = "/login-image.png"; // update this in production or move file to public/

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-7xl w-full bg-white rounded-2xl shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* left artwork / marketing */}
        <div className="relative bg-gradient-to-b from-indigo-50 via-white to-indigo-100 p-8">
          <div className="absolute inset-6 rounded-xl border-2 border-white/60 pointer-events-none" />

          <div className="h-full flex flex-col">
            <div>
              <h1 className="text-4xl font-semibold text-slate-800 mb-4">Join thousands of practices streamlining their workflow with Sole.</h1>
              <p className="text-slate-500 max-w-md">Manage your clients, services, and operations all in one simple platform.</p>
            </div>

            <div className="mt-6 h-full">
              <div className="rounded-lg overflow-hidden bg-white p-4 shadow-md h-full">
                {/* Use plain img to avoid Next.js Image runtime errors in sandbox */}
                <div className="w-full h-full relative bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
                  <img
                    src={localImagePath}
                    alt="marketing"
                    style={{ objectFit: "cover", inlineSize: "100%", blockSize: "100%" }}
                    className="block"
                    onError={(e) => {
                      // graceful fallback: hide broken image and show a placeholder
                      try {
                        const img = e.currentTarget as HTMLImageElement;
                        img.style.display = "none";
                        const parent = img.parentElement;
                        if (parent && !parent.querySelector('.placeholder')) {
                          const placeholder = document.createElement("div");
                          placeholder.className = 'placeholder';
                          placeholder.style.width = "100%";
                          placeholder.style.height = "100%";
                          placeholder.style.display = "flex";
                          placeholder.style.alignItems = "center";
                          placeholder.style.justifyContent = "center";
                          placeholder.style.background = "linear-gradient(90deg,#eef2ff,#fff)";
                          placeholder.style.color = '#6b7280';
                          placeholder.style.fontSize = '14px';
                          placeholder.innerText = "Marketing preview";
                          parent.appendChild(placeholder);
                        }
                      } catch (err) {
                        // swallow any DOM errors in restricted environments
                        console.warn('Image fallback error', err);
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* right panel: auth */}
        <div className="p-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white shadow flex items-center justify-center">S</div>
              <div className="text-slate-700 font-medium">Sole <span className="text-indigo-500">Practice</span></div>
            </div>
            <div>
              <SignInButton>
                <button className="px-4 py-2 border rounded-md text-sm">Login</button>
              </SignInButton>
            </div>
          </div>

          <div className="mt-12 max-w-md">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-white shadow mx-auto mb-4 flex items-center justify-center">👤</div>
              <h2 className="text-2xl font-semibold text-slate-800">Create Your Sole Business Account</h2>
              <p className="text-slate-500 mt-2">Get started by submitting email address.</p>
            </div>

            <form onSubmit={handleEmailSubmit} className="mt-8">
              <label className="block text-sm text-slate-600 mb-2">Email Address</label>
              <div className="flex items-center gap-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="mail@example.com"
                  className="flex-1 px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </div>

              <div className="mt-6">
                {/* Clerk SignUpButton wraps the trigger for Clerk's hosted sign-up flow. */}
                <SignUpButton mode="redirect">
                  <button type="button" disabled={submitting} className="w-full py-3 rounded-lg bg-indigo-600 text-white font-medium">{submitting ? 'Opening...' : 'Sign Up'}</button>
                </SignUpButton>
              </div>
            </form>

            <div className="mt-6 text-center text-slate-400">Or sign up with</div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                onClick={() => { if (typeof window !== 'undefined') window.location.href = "/sign-in?provider=google"; }}
                className="flex items-center gap-3 justify-center border rounded-lg px-3 py-2 bg-white"
                type="button"
              >
                <img src="/assets/google.svg" alt="Google" className="w-5 h-5" />
                <span className="text-sm">Continue with Google</span>
              </button>

              <button
                onClick={() => { if (typeof window !== 'undefined') window.location.href = "/sign-in?provider=xero"; }}
                className="flex items-center gap-3 justify-center border rounded-lg px-3 py-2 bg-white"
                type="button"
              >
                <img src="/assets/xero.svg" alt="Xero" className="w-5 h-5" />
                <span className="text-sm">Continue with Xero</span>
              </button>

              <button
                onClick={() => { if (typeof window !== 'undefined') window.location.href = "/sign-in?provider=outlook"; }}
                className="flex items-center gap-3 justify-center border rounded-lg px-3 py-2 bg-white"
                type="button"
              >
                <img src="/assets/outlook.svg" alt="Outlook" className="w-5 h-5" />
                <span className="text-sm">Continue with Outlook</span>
              </button>

              <button
                onClick={() => { if (typeof window !== 'undefined') window.location.href = "/sign-in?provider=intuit"; }}
                className="flex items-center gap-3 justify-center border rounded-lg px-3 py-2 bg-white"
                type="button"
              >
                <img src="/assets/intuit.svg" alt="Intuit" className="w-5 h-5" />
                <span className="text-sm">Continue with Intuit</span>
              </button>
            </div>

            <div className="mt-8 text-slate-400 text-sm">Sole Practice © 2025</div>
            <div className="mt-2 flex gap-4 text-sm text-slate-400">
              <a className="underline" href="#">Contact</a>
              <a className="underline" href="#">Privacy</a>
              <a className="underline" href="#">Terms</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

