"use client";

import * as React from "react";

import IcPassword from "@/components/icons/IcPassword";
import IcPasswordOff from "@/components/icons/IcPasswordOff";
import { Input } from "./input";
import type { InputProps } from "./input.types";

export type PasswordInputProps = Omit<InputProps, "type" | "endAdornment">;

export const PasswordInput = React.forwardRef<
  HTMLInputElement,
  PasswordInputProps
>(function PasswordInput({ disabled, ...props }, ref) {
  const [isVisible, setIsVisible] = React.useState(false);
  const Icon = isVisible ? IcPassword : IcPasswordOff;

  return (
    <Input
      {...props}
      ref={ref}
      disabled={disabled}
      type={isVisible ? "text" : "password"}
      endAdornment={
        <button
          type="button"
          disabled={disabled}
          aria-label="Show password"
          aria-pressed={isVisible}
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-sm hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 disabled:cursor-not-allowed disabled:hover:text-inherit"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setIsVisible((visible) => !visible)}
        >
          <Icon aria-hidden="true" focusable="false" className="size-4" />
        </button>
      }
    />
  );
});

PasswordInput.displayName = "PasswordInput";
