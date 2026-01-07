"use client";

import { useState, KeyboardEvent } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

type TagInputProps = {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  className?: string;
};

export function TagInput({
  value,
  onChange,
  placeholder = "Type and press Enter",
  className
}: TagInputProps) {
  const [inputValue, setInputValue] = useState("");

  const addTag = () => {
    const tag = inputValue.trim();
    if (!tag || value.includes(tag)) return;

    onChange([...value, tag]);
    setInputValue("");
  };

  const removeTag = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addTag();
    }

    if (e.key === "Backspace" && !inputValue && value.length) {
      removeTag(value.length - 1);
    }
  };

  return (
    <div
      className={cn(
        `
        flex flex-wrap items-center gap-2
        min-h-[40px]
        rounded-[10px]
        border border-input
        bg-background
        px-3 py-2
        text-base
        ring-offset-background

        focus-within:border-[#4D4DFF]
        focus-within:shadow-[0px_0px_0px_4px_#4D4DFF33]

        disabled:cursor-not-allowed disabled:opacity-50
        `,
        className
      )}
    >
      {value.map((tag, index) => (
        <span
          key={index}
          className="
            flex items-center gap-1
            bg-[#EBF1FF]
            text-[#375DFB]
            px-2 py-1
            rounded-md
            text-sm
          "
        >
          {tag}
          <button
            type="button"
            onClick={() => removeTag(index)}
            className="hover:text-red-500"
          >
            <X size={14} />
          </button>
        </span>
      ))}

      <input
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={value.length === 0 ? placeholder : ""}
        className="
          flex-1
          min-w-[120px]
          border-0
          p-0
          text-sm
          outline-none
          placeholder:text-gray-400
        "
      />
    </div>
  );
}
