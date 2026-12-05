import * as React from "react";

import { cn } from "@/lib/cn";

export const SidebarHeader = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div">
>(function SidebarHeader({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      data-slot="sidebar-header"
      className={cn("flex min-h-14 items-center border-b px-3", className)}
      {...props}
    />
  );
});

export const SidebarContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div">
>(function SidebarContent({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      data-slot="sidebar-content"
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2",
        className,
      )}
      {...props}
    />
  );
});

export const SidebarFooter = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div">
>(function SidebarFooter({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      data-slot="sidebar-footer"
      className={cn("border-t p-2", className)}
      {...props}
    />
  );
});

export const SidebarGroup = React.forwardRef<
  HTMLElement,
  React.ComponentPropsWithoutRef<"section">
>(function SidebarGroup({ className, ...props }, ref) {
  return (
    <section
      ref={ref}
      data-slot="sidebar-group"
      className={cn("flex flex-col gap-1", className)}
      {...props}
    />
  );
});

export const SidebarGroupLabel = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div">
>(function SidebarGroupLabel({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      data-slot="sidebar-group-label"
      className={cn(
        "px-2 py-1 text-xs font-medium text-muted-foreground",
        "group-data-[state=collapsed]/sidebar:hidden",
        className,
      )}
      {...props}
    />
  );
});
