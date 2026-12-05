"use client";

import * as React from "react";

import type {
  SidebarCloseProps,
  SidebarProps,
  SidebarTriggerProps,
} from "./sidebar.types";
import { cn } from "./sidebar.utils";
import { useSidebar } from "./use-sidebar";

export const Sidebar = React.forwardRef<HTMLElement, SidebarProps>(
  function Sidebar(
    { id, className, children, overlayLabel = "Close sidebar", ...props },
    ref,
  ) {
    const { state, isMobile, openMobile, sidebarId, closeMobileSidebar } =
      useSidebar();

    const resolvedId = id ?? sidebarId;

    React.useEffect(() => {
      if (!isMobile || !openMobile) {
        return;
      }

      function handleEscape(event: KeyboardEvent) {
        if (event.key === "Escape") {
          closeMobileSidebar();
        }
      }

      window.addEventListener("keydown", handleEscape);

      return () => {
        window.removeEventListener("keydown", handleEscape);
      };
    }, [isMobile, openMobile, closeMobileSidebar]);

    if (isMobile) {
      if (!openMobile) {
        return null;
      }

      return (
        <>
          <button
            type="button"
            aria-label={overlayLabel}
            data-slot="sidebar-overlay"
            className="fixed inset-0 z-40 bg-black/40"
            onClick={closeMobileSidebar}
          />

          <aside
            ref={ref}
            id={resolvedId}
            data-slot="sidebar"
            data-state="open"
            className={cn(
              "group/sidebar fixed inset-y-0 left-0 z-50",
              "flex w-(--sidebar-mobile-width) flex-col",
              "border-r bg-background shadow-lg",
              className,
            )}
            {...props}
          >
            {children}
          </aside>
        </>
      );
    }

    return (
      <aside
        ref={ref}
        id={resolvedId}
        data-slot="sidebar"
        data-state={state}
        className={cn(
          "group/sidebar sticky top-0 flex h-screen shrink-0 flex-col",
          "border-r bg-background transition-[width] duration-200",
          "data-[state=expanded]:w-(--sidebar-width)",
          "data-[state=collapsed]:w-(--sidebar-collapsed-width)",
          className,
        )}
        {...props}
      >
        {children}
      </aside>
    );
  },
);

export const SidebarMain = React.forwardRef<
  HTMLElement,
  React.ComponentPropsWithoutRef<"main">
>(function SidebarMain({ className, ...props }, ref) {
  return (
    <main
      ref={ref}
      data-slot="sidebar-main"
      className={cn("min-w-0 flex-1 bg-background", className)}
      {...props}
    />
  );
});

export const SidebarTrigger = React.forwardRef<
  HTMLButtonElement,
  SidebarTriggerProps
>(function SidebarTrigger(
  {
    className,
    type = "button",
    onClick,
    toggleOnClick = true,
    children,
    "aria-label": ariaLabel = "Toggle sidebar",
    ...props
  },
  ref,
) {
  const { open, openMobile, isMobile, sidebarId, toggleSidebar } = useSidebar();

  const isExpanded = isMobile ? openMobile : open;

  return (
    <button
      ref={ref}
      type={type}
      data-slot="sidebar-trigger"
      aria-label={ariaLabel}
      aria-controls={sidebarId}
      aria-expanded={isExpanded}
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-md",
        "border bg-background transition-colors",
        "hover:bg-muted focus-visible:outline-none focus-visible:ring-2",
        "focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);

        if (!event.defaultPrevented && toggleOnClick) {
          toggleSidebar();
        }
      }}
      {...props}
    >
      {children}
    </button>
  );
});

export const SidebarClose = React.forwardRef<
  HTMLButtonElement,
  SidebarCloseProps
>(function SidebarClose(
  {
    className,
    type = "button",
    onClick,
    children,
    "aria-label": ariaLabel = "Close sidebar",
    ...props
  },
  ref,
) {
  const { closeMobileSidebar } = useSidebar();

  return (
    <button
      ref={ref}
      type={type}
      data-slot="sidebar-close"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-md",
        "transition-colors hover:bg-muted",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        "disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);

        if (!event.defaultPrevented) {
          closeMobileSidebar();
        }
      }}
      {...props}
    >
      {children}
    </button>
  );
});
