"use client";

import * as React from "react";
import { Slot, Slottable } from "@radix-ui/react-slot";
import type { VariantProps } from "class-variance-authority";
import { buttonVariants } from "./button.variants";
import { cn } from "@/lib/cn";

export type ButtonProps = React.ComponentPropsWithRef<"button"> &
  VariantProps<typeof buttonVariants> & {
    /**
     * Render button styling onto the direct child.
     *
     * @example
     * <Button asChild>
     *   <Link href="/products">Products</Link>
     * </Button>
     */
    asChild?: boolean;

    /**
     * Displays a spinner and prevents user interaction.
     */
    isLoading?: boolean;

    /**
     * Accessible loading description.
     */
    loadingText?: string;
  };

export function Button({
  ref,
  className,
  variant,
  size,
  fullWidth,
  asChild = false,
  isLoading = false,
  loadingText = "Loading",
  disabled,
  children,
  type,
  onClick,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  const isDisabled = disabled || isLoading;

  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    /*
     * `disabled` does not work natively when `asChild`
     * renders an anchor element, so prevent interaction manually.
     */
    if (isDisabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    onClick?.(event);
  }

  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : (type ?? "button")}
      className={cn(
        buttonVariants({
          variant,
          size,
          fullWidth,
        }),
        className,
      )}
      disabled={asChild ? undefined : isDisabled}
      aria-disabled={asChild && isDisabled ? true : undefined}
      aria-busy={isLoading || undefined}
      data-loading={isLoading || undefined}
      onClick={handleClick}
      {...props}
    >
      {isLoading && (
        <>
          <span
            aria-hidden="true"
            className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent"
          />

          <span className="sr-only">{loadingText}</span>
        </>
      )}

      <Slottable>{children}</Slottable>
    </Comp>
  );
}
