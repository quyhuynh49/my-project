"use client";

import * as React from "react";

import { inputControlVariants, inputFieldVariants } from "./input.variants";
import { InputProps } from "./input.types";
import { cn } from "@/lib/cn";

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input(
    {
      id,
      size = "md",

      label,
      helperText,
      error = false,

      startAdornment,
      endAdornment,

      disabled,
      required,

      className,
      containerClassName,
      fieldClassName,
      labelClassName,
      startAdornmentClassName,
      endAdornmentClassName,
      helperTextClassName,

      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,

      ...props
    },
    ref,
  ) {
    const generatedId = React.useId();

    const inputId = id ?? `input-${generatedId.replaceAll(":", "")}`;

    const helperTextId = helperText ? `${inputId}-description` : undefined;

    const describedBy = [ariaDescribedBy, helperTextId]
      .filter(Boolean)
      .join(" ");

    return (
      <div
        data-slot="input-root"
        data-disabled={disabled || undefined}
        data-invalid={error || undefined}
        className={cn("flex w-full flex-col gap-1.5", containerClassName)}
      >
        {label ? (
          <label
            data-slot="input-label"
            htmlFor={inputId}
            className={cn(
              "text-sm font-medium leading-none text-slate-700",
              disabled && "cursor-not-allowed text-slate-400",
              labelClassName,
            )}
          >
            {label}

            {required ? (
              <span aria-hidden="true" className="ml-1 text-red-500">
                *
              </span>
            ) : null}
          </label>
        ) : null}

        <div
          data-slot="input-field"
          data-disabled={disabled || undefined}
          data-invalid={error || undefined}
          className={cn(
            inputFieldVariants({
              size,
              invalid: error,
              disabled,
            }),
            fieldClassName,
          )}
        >
          {startAdornment ? (
            <span
              data-slot="input-start-adornment"
              className={cn(
                "inline-flex shrink-0 items-center justify-center",
                "text-slate-500",
                "[&>svg]:size-4",
                disabled && "text-slate-400",
                startAdornmentClassName,
              )}
            >
              {startAdornment}
            </span>
          ) : null}

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            required={required}
            aria-invalid={ariaInvalid ?? (error || undefined)}
            aria-describedby={describedBy || undefined}
            data-slot="input-control"
            className={cn(
              inputControlVariants({
                size,
              }),
              className,
            )}
            {...props}
          />

          {endAdornment ? (
            <span
              data-slot="input-end-adornment"
              className={cn(
                "inline-flex shrink-0 items-center justify-center",
                "text-slate-500",
                "[&>svg]:size-4",
                disabled && "text-slate-400",
                endAdornmentClassName,
              )}
            >
              {endAdornment}
            </span>
          ) : null}
        </div>

        {helperText ? (
          <p
            id={helperTextId}
            data-slot="input-description"
            role={error ? "alert" : undefined}
            className={cn(
              "text-xs leading-4",
              error ? "text-red-600" : "text-slate-500",
              helperTextClassName,
            )}
          >
            {helperText}
          </p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = "Input";
