"use client";
import { AuthenticateWithRedirectCallback } from "@clerk/nextjs";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useToast } from "../../../../../../libs/ui-components/src";

export default function SSOPreview() {
  const router = useRouter();
  const { user, isLoaded, isSignedIn } = useUser();
  const toast = useToast();

  useEffect(() => {
    if (isLoaded) {
        if(!user || !isSignedIn) {
            router.push("/signup");
            toast.push({ message: "You are not signed in", type: "error" });
            return;
        }
    }
  }, [isLoaded, user, isSignedIn]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
        <p className="text-slate-600">Completing SSO...</p>
      </div>
      <AuthenticateWithRedirectCallback />
      <div id="clerk-captcha" />
    </div>
  );
}
