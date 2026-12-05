"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import * as React from "react";
import { cn } from "@/lib/cn";
import {
  DEFAULT_POPOVER_COLLISION_PADDING,
  DEFAULT_POPOVER_SIDE_OFFSET,
} from "./popover.constants";
import type {
  PopoverAnchorProps,
  PopoverArrowProps,
  PopoverCloseProps,
  PopoverContentProps,
  PopoverTriggerProps,
} from "./popover.types";

export const PopoverTrigger = React.forwardRef<HTMLButtonElement, PopoverTriggerProps>(
  function PopoverTrigger({ className, ...props }, ref) {
    return (
      <PopoverPrimitive.Trigger
        ref={ref}
        data-slot="popover-trigger"
        className={cn(
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          "disabled:pointer-events-none disabled:opacity-50",
          className,
        )}
        {...props}
      />
    );
  },
);

export const PopoverAnchor = React.forwardRef<HTMLDivElement, PopoverAnchorProps>(
  function PopoverAnchor(props, ref) {
    return <PopoverPrimitive.Anchor ref={ref} data-slot="popover-anchor" {...props} />;
  },
);

export const PopoverContent = React.forwardRef<HTMLDivElement, PopoverContentProps>(
  function PopoverContent(
    {
      className,
      container,
      forceMount,
      align = "start",
      sideOffset = DEFAULT_POPOVER_SIDE_OFFSET,
      collisionPadding = DEFAULT_POPOVER_COLLISION_PADDING,
      onEscapeKeyDown,
      ...props
    },
    ref,
  ) {
    return (
      <PopoverPrimitive.Portal container={container} forceMount={forceMount}>
        <PopoverPrimitive.Content
          ref={ref}
          data-slot="popover-content"
          forceMount={forceMount}
          align={align}
          sideOffset={sideOffset}
          collisionPadding={collisionPadding}
          onEscapeKeyDown={(event) => {
            onEscapeKeyDown?.(event);
            // Close this layer without also closing the mobile sidebar.
            event.stopPropagation();
          }}
          className={cn(
            "z-50 w-64 rounded-lg border border-slate-200 bg-background p-4 text-slate-900 shadow-lg outline-none",
            "max-w-[var(--radix-popover-content-available-width)] max-h-[var(--radix-popover-content-available-height)] overflow-y-auto",
            className,
          )}
          {...props}
        />
      </PopoverPrimitive.Portal>
    );
  },
);

export const PopoverClose = React.forwardRef<HTMLButtonElement, PopoverCloseProps>(
  function PopoverClose({ className, ...props }, ref) {
    return (
      <PopoverPrimitive.Close
        ref={ref}
        data-slot="popover-close"
        className={cn(
          "inline-flex size-8 shrink-0 items-center justify-center rounded-md",
          "hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          "disabled:pointer-events-none disabled:opacity-50",
          className,
        )}
        {...props}
      />
    );
  },
);

export const PopoverArrow = React.forwardRef<SVGSVGElement, PopoverArrowProps>(
  function PopoverArrow({ className, ...props }, ref) {
    return (
      <PopoverPrimitive.Arrow
        ref={ref}
        data-slot="popover-arrow"
        className={cn("fill-background", className)}
        {...props}
      />
    );
  },
);
