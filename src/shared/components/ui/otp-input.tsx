"use client";

import { cn } from "cn";
import React, { useCallback, useEffect, useRef, type JSX } from "react";

export interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  disabled?: boolean;
  autoFocus?: boolean;
  className?: string;
  hasError?: boolean;
}

export function OtpInput({
  value,
  onChange,
  length = 6,
  disabled = false,
  autoFocus = true,
  className,
  hasError = false,
}: OtpInputProps): JSX.Element {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (autoFocus && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [autoFocus]);

  const handleChange = useCallback(
    (index: number, char: string): void => {
      const sanitized = char.replace(/\D/g, "");
      if (!sanitized) {
        return;
      }

      // If user pasted or entered multiple digits
      if (sanitized.length > 1) {
        const chars = sanitized.slice(0, length).split("");
        const newValue = chars.join("");
        onChange(newValue);
        const nextIndex = Math.min(chars.length, length - 1);
        inputRefs.current[nextIndex]?.focus();
        return;
      }

      const currentChars = value.split("");
      currentChars[index] = sanitized.charAt(0);
      const nextValue = currentChars.join("");
      onChange(nextValue);

      if (index < length - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [length, onChange, value],
  );

  const handleKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent<HTMLInputElement>): void => {
      if (e.key === "Backspace") {
        if (!value[index] && index > 0) {
          inputRefs.current[index - 1]?.focus();
        } else {
          const currentChars = value.split("");
          currentChars[index] = "";
          onChange(currentChars.join(""));
        }
      } else if (e.key === "ArrowLeft" && index > 0) {
        inputRefs.current[index - 1]?.focus();
      } else if (e.key === "ArrowRight" && index < length - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [length, onChange, value],
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLInputElement>): void => {
      e.preventDefault();
      const pasted = e.clipboardData.getData("text/plain").replace(/\D/g, "").slice(0, length);
      if (pasted) {
        onChange(pasted);
        const focusIdx = Math.min(pasted.length, length - 1);
        inputRefs.current[focusIdx]?.focus();
      }
    },
    [length, onChange],
  );

  return (
    <div
      role="group"
      aria-label="One-Time Verification Code"
      className={cn("flex items-center justify-center gap-2 sm:gap-2.5", className)}
    >
      {Array.from({ length }, (_, idx) => `otp-digit-${idx}`).map((slotKey, idx) => {
        const char = value[idx] ?? "";
        return (
          <input
            key={slotKey}
            ref={(el) => {
              inputRefs.current[idx] = el;
            }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={1}
            value={char}
            disabled={disabled}
            onChange={(e) => {
              handleChange(idx, e.target.value);
            }}
            onKeyDown={(e) => {
              handleKeyDown(idx, e);
            }}
            onPaste={handlePaste}
            onFocus={(e) => {
              e.target.select();
            }}
            aria-label={`Digit ${idx + 1} of ${length}`}
            className={cn(
              "size-11 sm:size-12 rounded-md text-center font-mono text-lg font-semibold tracking-normal transition-all outline-none select-none",
              "border border-border/70 bg-muted/20 text-foreground",
              "focus:border-foreground focus:ring-2 focus:ring-foreground/20 focus:bg-background",
              "disabled:cursor-not-allowed disabled:opacity-50",
              hasError && "border-destructive text-destructive focus:border-destructive focus:ring-destructive/20",
            )}
          />
        );
      })}
    </div>
  );
}
