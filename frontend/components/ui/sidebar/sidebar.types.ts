import type * as React from "react";

export type SidebarState = "expanded" | "collapsed";

export type SidebarContextValue = {
  state: SidebarState;
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  openMobile: boolean;
  setOpenMobile: React.Dispatch<React.SetStateAction<boolean>>;
  isMobile: boolean;
  sidebarId: string;
  toggleSidebar: () => void;
  closeMobileSidebar: () => void;
};

export type SidebarProviderProps = React.ComponentPropsWithoutRef<"div"> & {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;

  defaultOpenMobile?: boolean;
  openMobile?: boolean;
  onOpenMobileChange?: (open: boolean) => void;

  /** Override mobile detection, primarily for testing or custom layouts. */
  isMobile?: boolean;
  mobileBreakpoint?: number;

  sidebarId?: string;
  sidebarWidth?: string;
  collapsedWidth?: string;
  mobileWidth?: string;
};

export type SidebarProps = React.ComponentPropsWithoutRef<"aside"> & {
  overlayLabel?: string;
};

export type SidebarTriggerProps =
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    toggleOnClick?: boolean;
  };

export type SidebarCloseProps = React.ButtonHTMLAttributes<HTMLButtonElement>;
