"use client";

import { Slot } from "@radix-ui/react-slot";
import type { VariantProps } from "class-variance-authority";
import * as React from "react";

import { sidebarMenuButtonVariants } from "./sidebar-menu.styles";
import { cn } from "./sidebar.utils";
import { useSidebar } from "./use-sidebar";

export const SidebarMenu = React.forwardRef<
  HTMLUListElement,
  React.ComponentPropsWithoutRef<"ul">
>(function SidebarMenu({ className, ...props }, ref) {
  return (
    <ul
      ref={ref}
      data-slot="sidebar-menu"
      className={cn("flex flex-col gap-1", className)}
      {...props}
    />
  );
});

export const SidebarMenuItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentPropsWithoutRef<"li">
>(function SidebarMenuItem({ className, ...props }, ref) {
  return (
    <li
      ref={ref}
      data-slot="sidebar-menu-item"
      className={cn("relative", className)}
      {...props}
    />
  );
});

export type SidebarMenuButtonProps = Omit<
  React.ComponentPropsWithoutRef<"button">,
  "onClick"
> &
  VariantProps<typeof sidebarMenuButtonVariants> & {
    asChild?: boolean;
    isActive?: boolean;
    closeOnMobileClick?: boolean;
    onClick?: React.MouseEventHandler<HTMLElement>;
  };

export const SidebarMenuButton = React.forwardRef<
  HTMLElement,
  SidebarMenuButtonProps
>(function SidebarMenuButton(
  {
    asChild = false,
    isActive = false,
    closeOnMobileClick = true,
    variant,
    className,
    onClick,
    type = "button",
    "aria-current": ariaCurrent,
    ...props
  },
  ref,
) {
  const { isMobile, closeMobileSidebar } = useSidebar();

  const resolvedClassName = cn(
    sidebarMenuButtonVariants({
      variant,
      active: isActive,
    }),
    className,
  );

  const handleClick: React.MouseEventHandler<HTMLElement> = (event) => {
    onClick?.(event);

    if (!event.defaultPrevented && isMobile && closeOnMobileClick) {
      closeMobileSidebar();
    }
  };

  const sharedProps = {
    "data-slot": "sidebar-menu-button",
    "data-active": isActive,
    "aria-current": ariaCurrent ?? (isActive ? "page" : undefined),
    className: resolvedClassName,
    onClick: handleClick,
  } as const;

  if (asChild) {
    return <Slot ref={ref} {...sharedProps} {...props} />;
  }

  return (
    <button
      ref={ref as React.ForwardedRef<HTMLButtonElement>}
      type={type}
      {...sharedProps}
      {...props}
    />
  );
});
