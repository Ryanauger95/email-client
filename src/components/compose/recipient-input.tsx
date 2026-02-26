"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface RecipientInputProps {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  className?: string;
}

export function RecipientInput({
  value,
  onChange,
  placeholder = "Add recipients",
  className,
}: RecipientInputProps) {
  const [inputValue, setInputValue] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  const addRecipient = (email: string) => {
    const trimmed = email.trim();
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed]);
    }
    setInputValue("");
  };

  const removeRecipient = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === "," || e.key === "Tab") {
      e.preventDefault();
      if (inputValue.trim()) {
        addRecipient(inputValue);
      }
    } else if (e.key === "Backspace" && !inputValue && value.length > 0) {
      removeRecipient(value.length - 1);
    }
  };

  const handleBlur = () => {
    if (inputValue.trim()) {
      addRecipient(inputValue);
    }
  };

  return (
    <div
      className={cn(
        "flex min-h-[36px] flex-1 flex-wrap items-center gap-1 rounded-md px-1",
        className
      )}
      onClick={() => inputRef.current?.focus()}
    >
      {value.map((email, index) => (
        <span
          key={index}
          className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs text-foreground"
        >
          {email}
          <button
            onClick={(e) => {
              e.stopPropagation();
              removeRecipient(index);
            }}
            className="ml-1 text-muted-foreground hover:text-foreground"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        placeholder={value.length === 0 ? placeholder : ""}
        className="min-w-[120px] flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}
