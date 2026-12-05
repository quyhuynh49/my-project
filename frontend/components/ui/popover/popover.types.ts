import type * as PopoverPrimitive from "@radix-ui/react-popover";
import type * as React from "react";

export type PopoverState = "open" | "closed";
export type PopoverContextValue = {
  state: PopoverState;
  open: boolean;
  setOpen: (open: boolean) => void;
  togglePopover: () => void;
  closePopover: () => void;
};

export type PopoverProviderProps = React.ComponentPropsWithoutRef<
  typeof PopoverPrimitive.Root
>;
export type PopoverTriggerProps = React.ComponentPropsWithoutRef<
  typeof PopoverPrimitive.Trigger
>;
export type PopoverContentProps = React.ComponentPropsWithoutRef<
  typeof PopoverPrimitive.Content
> & {
  /** Defaults to document.body. Useful inside other overlay containers. */
  container?: React.ComponentPropsWithoutRef<
    typeof PopoverPrimitive.Portal
  >["container"];
};
export type PopoverAnchorProps = React.ComponentPropsWithoutRef<
  typeof PopoverPrimitive.Anchor
>;
export type PopoverCloseProps = React.ComponentPropsWithoutRef<
  typeof PopoverPrimitive.Close
>;
export type PopoverArrowProps = React.ComponentPropsWithoutRef<
  typeof PopoverPrimitive.Arrow
>;
export type PopoverTitleProps = React.ComponentPropsWithoutRef<
  typeof PopoverPrimitive.Title
>;
export type PopoverDescriptionProps = React.ComponentPropsWithoutRef<
  typeof PopoverPrimitive.Description
>;
