"use client";

import * as React from "react";

import {
  DEFAULT_SIDEBAR_COLLAPSED_WIDTH,
  DEFAULT_SIDEBAR_MOBILE_BREAKPOINT,
  DEFAULT_SIDEBAR_MOBILE_WIDTH,
  DEFAULT_SIDEBAR_WIDTH,
} from "./sidebar.constants";
import { SidebarContext } from "./sidebar-context";
import type {
  SidebarContextValue,
  SidebarProviderProps,
} from "./sidebar.types";
import { cn } from "./sidebar.utils";
import { useIsMobile } from "./use-is-mobile";

type UseControllableBooleanOptions = {
  value?: boolean;
  defaultValue: boolean;
  onChange?: (value: boolean) => void;
};

function useControllableBoolean({
  value,
  defaultValue,
  onChange,
}: UseControllableBooleanOptions) {
  const isControlled = value !== undefined;

  const [internalValue, setInternalValue] = React.useState(defaultValue);

  const currentValue = value ?? internalValue;

  const currentValueRef = React.useRef(currentValue);

  React.useEffect(() => {
    currentValueRef.current = currentValue;
  }, [currentValue]);

  const setValue = React.useCallback<
    React.Dispatch<React.SetStateAction<boolean>>
  >(
    (nextValue) => {
      const resolvedValue =
        typeof nextValue === "function"
          ? nextValue(currentValueRef.current)
          : nextValue;

      if (resolvedValue === currentValueRef.current) {
        return;
      }

      currentValueRef.current = resolvedValue;

      if (!isControlled) {
        setInternalValue(resolvedValue);
      }

      onChange?.(resolvedValue);
    },
    [isControlled, onChange],
  );

  return [currentValue, setValue] as const;
}

export const SidebarProvider = React.forwardRef<
  HTMLDivElement,
  SidebarProviderProps
>(function SidebarProvider(
  {
    defaultOpen = true,
    open: controlledOpen,
    onOpenChange,

    defaultOpenMobile = false,
    openMobile: controlledOpenMobile,
    onOpenMobileChange,

    isMobile: controlledIsMobile,
    mobileBreakpoint = DEFAULT_SIDEBAR_MOBILE_BREAKPOINT,

    sidebarId: providedSidebarId,

    sidebarWidth = DEFAULT_SIDEBAR_WIDTH,
    collapsedWidth = DEFAULT_SIDEBAR_COLLAPSED_WIDTH,
    mobileWidth = DEFAULT_SIDEBAR_MOBILE_WIDTH,

    className,
    style,
    children,
    ...props
  },
  ref,
) {
  const generatedId = React.useId();

  const sidebarId =
    providedSidebarId ?? `sidebar-${generatedId.replaceAll(":", "")}`;

  const detectedIsMobile = useIsMobile(mobileBreakpoint);
  const isMobile = controlledIsMobile ?? detectedIsMobile;

  const [open, setOpen] = useControllableBoolean({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const [openMobile, setOpenMobile] = useControllableBoolean({
    value: controlledOpenMobile,
    defaultValue: defaultOpenMobile,
    onChange: onOpenMobileChange,
  });

  const closeMobileSidebar = React.useCallback(() => {
    setOpenMobile(false);
  }, [setOpenMobile]);

  const toggleSidebar = React.useCallback(() => {
    if (isMobile) {
      setOpenMobile((current) => !current);
      return;
    }

    setOpen((current) => !current);
  }, [isMobile, setOpen, setOpenMobile]);

  React.useEffect(() => {
    if (!isMobile && openMobile) {
      setOpenMobile(false);
    }
  }, [isMobile, openMobile, setOpenMobile]);

  const state: SidebarContextValue["state"] = open ? "expanded" : "collapsed";

  const contextValue = React.useMemo<SidebarContextValue>(
    () => ({
      state,
      open,
      setOpen,
      openMobile,
      setOpenMobile,
      isMobile,
      sidebarId,
      toggleSidebar,
      closeMobileSidebar,
    }),
    [
      state,
      open,
      setOpen,
      openMobile,
      setOpenMobile,
      isMobile,
      sidebarId,
      toggleSidebar,
      closeMobileSidebar,
    ],
  );

  return (
    <SidebarContext.Provider value={contextValue}>
      <div
        ref={ref}
        data-slot="sidebar-wrapper"
        className={cn("flex min-h-screen w-full", className)}
        style={
          {
            "--sidebar-width": sidebarWidth,
            "--sidebar-collapsed-width": collapsedWidth,
            "--sidebar-mobile-width": mobileWidth,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  );
});

SidebarProvider.displayName = "SidebarProvider";
