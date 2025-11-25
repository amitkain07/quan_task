"use client";
import { AuthenticateWithRedirectCallback } from "@clerk/nextjs";

export default function SSOPreview() {
  return (
    <>
      <AuthenticateWithRedirectCallback />
      <div id="clerk-captcha" />
    </>
  );
}
