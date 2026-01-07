import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getFullName = (userData?: {
  first_name?: string | null;
  middle_name?: string | null;
  last_name?: string | null;
}): string => {
  const fullName = `${userData?.first_name ?? ''} ${userData?.middle_name ?? ''} ${userData?.last_name ?? ''}`;

  return fullName
    .replace(/\s+/g, ' ')
    .trim();
};

export const getInitials = (user: any) => {
  if (!user) return "?";
  const first = user.first_name?.[0] || "";
  const last = user.last_name?.[0] || "";
  return (first + last).toUpperCase() || user.email?.[0]?.toUpperCase() || "?";
};