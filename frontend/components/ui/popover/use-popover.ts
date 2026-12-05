"use client";

import { useContext } from "react";
import { PopoverContext } from "./popover-context";

export function usePopover() {
  const context = useContext(PopoverContext);
  if (!context) {
    throw new Error("usePopover must be used inside PopoverProvider.");
  }
  return context;
}
