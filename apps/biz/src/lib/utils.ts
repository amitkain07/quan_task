import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function isValidMail(mail: string) {
  return String(mail)
    .toLowerCase()
    .match(
      /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
    );
}

export function capitalizeFirstLetter(string: string) {
  let updatedString = String(string).charAt(0).toUpperCase() + String(string).slice(1);
  return updatedString;
}

export function isLexicalEmpty(editorJson: any): boolean {
  if (!editorJson?.root?.children) return true;

  const children = editorJson.root.children;

  // Only one paragraph and it has no children (no text nodes)
  if (
    children.length === 1 &&
    children[0].type === "paragraph" &&
    (!children[0].children || children[0].children.length === 0)
  ) {
    return true;
  }

  // Also handle case where paragraph has empty text nodes
  if (
    children.length === 1 &&
    children[0].type === "paragraph" &&
    children[0].children.every(
      (c: any) => c.type === "text" && !c.text?.trim()
    )
  ) {
    return true;
  }

  return false;
}

export function getLexicalTextLength(value: any) {
  if (!value?.json?.root) return 0;
  let text = '';

  const traverse = (node: any) => {
    if (node.type === "text" && node.text) {
      text += node.text;
    }
    if (Array.isArray(node.children)) {
      node.children.forEach(traverse);
    }
  };

  traverse(value.json.root);
  return text?.trim()?.length;
};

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
export const hexToRgb = (hex: string) => {
  const h = hex.replace("#", "");
  const bigint = parseInt(h, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
};

export const rgbToHex = (r: number, g: number, b: number) =>
  "#" +
  [r, g, b]
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");

export const withAlpha = (hex: string, alphaHex: string) => `${hex}${alphaHex}`;

export const lightenHex = (hex: string, amount = 0.9) => {
  let c = hex.replace("#", "");
  let num = parseInt(c, 16);
  let r = Math.min(255, Math.floor(((num >> 16) & 255) * amount + 255 * (1 - amount)));
  let g = Math.min(255, Math.floor(((num >> 8) & 255) * amount + 255 * (1 - amount)));
  let b = Math.min(255, Math.floor((num & 255) * amount + 255 * (1 - amount)));
  return `rgb(${r}, ${g}, ${b})`;
};

export const getFirstNameInitials = (name: string) => {
  const names = name.split(" ");
  let initials = "";
  initials += names[0][0];
  return initials;
}

export const formatUSD = (
  value: number | string,
  options?: {
    minimumFractionDigits?: number;
    maximumFractionDigits?: number;
  }
): string => {
  if (value === null || value === undefined || value === "") return "$0.00";

  const number = Number(value);
  if (isNaN(number)) return "$0.00";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: options?.minimumFractionDigits ?? 2,
    maximumFractionDigits: options?.maximumFractionDigits ?? 2,
  }).format(number);
};

export function formatFolderName(slug?: string) {
  if (!slug || typeof slug !== "string") return "";

  return slug
    .replace(/[_-]+/g, " ")
    .replace(/\d+/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
export function getCreatedTime(dateString?: string) {
  if (!dateString) return "";

  const date = new Date(dateString);
  const now = new Date();

  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 0) return format(date, "dd MMM yyyy");

  // Just now
  if (diffInSeconds < 60) {
    return "just now";
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes > 1 ? "s" : ""} ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours > 1 ? "s" : ""} ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays} day${diffInDays > 1 ? "s" : ""} ago`;
  }

  const diffInWeeks = Math.floor(diffInDays / 7);
  if (diffInWeeks < 3) {
    return `${diffInWeeks} week${diffInWeeks > 1 ? "s" : ""} ago`;
  }

  // Fallback to exact date
  return format(date, "dd MMM yyyy");
}
