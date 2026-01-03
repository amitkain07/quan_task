'use client';

import { useClerk } from "@clerk/nextjs";
import { useEffect } from "react";
import { setClerkSignOut } from "../app/helper/authBridge";

export function ClerkBridge() {
  const { signOut } = useClerk();

  useEffect(() => {
    setClerkSignOut(signOut);
  }, [signOut]);

  return null;
}