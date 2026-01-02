import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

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