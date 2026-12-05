"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import * as React from "react";
import { PopoverContext } from "./popover-context";
import type { PopoverContextValue, PopoverProviderProps } from "./popover.types";

export function PopoverProvider({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
  ...props
}: PopoverProviderProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const open = controlledOpen ?? internalOpen;

  const setOpen = React.useCallback(
    (nextOpen: boolean) => {
      if (nextOpen === open) return;
      if (controlledOpen === undefined) setInternalOpen(nextOpen);
      onOpenChange?.(nextOpen);
    },
    [controlledOpen, onOpenChange, open],
  );
  const togglePopover = React.useCallback(() => setOpen(!open), [open, setOpen]);
  const closePopover = React.useCallback(() => setOpen(false), [setOpen]);

  const contextValue = React.useMemo<PopoverContextValue>(
    () => ({
      state: open ? "open" : "closed",
      open,
      setOpen,
      togglePopover,
      closePopover,
    }),
    [open, setOpen, togglePopover, closePopover],
  );

  return (
    <PopoverContext.Provider value={contextValue}>
      <PopoverPrimitive.Root {...props} open={open} onOpenChange={setOpen}>
        {children}
      </PopoverPrimitive.Root>
    </PopoverContext.Provider>
  );
}
