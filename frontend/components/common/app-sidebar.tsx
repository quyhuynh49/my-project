"use client";

import IcSidebarToggle from "@/components/icons/IcSidebarToggle";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMain,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import IcDatabase from "../icons/IcDatabase";
import { UserPopover } from "./user-popover";

export const SIDEBAR_ITEMS = [
  {
    label: "Data Sources",
    href: "/data-sources",
    icon: IcDatabase,
  },
];

export const ACCOUNT_PAGE_TITLES: Record<string, string> = {
  "/profile": "Profile",
  "/settings": "Settings",
};

interface AppSidebarProps {
  children: ReactNode;
}

function AppSidebarToggle() {
  const { open, openMobile, isMobile } = useSidebar();

  const expanded = isMobile ? openMobile : open;

  const label = isMobile
    ? expanded
      ? "Close navigation"
      : "Open navigation"
    : expanded
      ? "Collapse sidebar"
      : "Expand sidebar";

  return (
    <SidebarTrigger
      aria-label={label}
      title={label}
      className="border-transparent text-slate-500 hover:text-slate-900"
    >
      <IcSidebarToggle expanded={expanded} aria-hidden="true" />
    </SidebarTrigger>
  );
}

export function AppSidebar({ children }: AppSidebarProps) {
  const pathname = usePathname();

  const pageTitle =
    SIDEBAR_ITEMS.find((item) => item.href === pathname)?.label ??
    ACCOUNT_PAGE_TITLES[pathname] ??
    "Dashboard";

  return (
    <SidebarProvider>
      <Sidebar className="border-slate-200">
        <SidebarHeader className="min-h-16 justify-between gap-2 border-b border-slate-200 px-4 group-data-[state=collapsed]/sidebar:justify-center group-data-[state=collapsed]/sidebar:px-2">
          <Link
            href="/"
            className="min-w-0 truncate rounded-sm text-base font-semibold tracking-tight text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring group-data-[state=collapsed]/sidebar:hidden"
          >
            Project
          </Link>

          <AppSidebarToggle />
        </SidebarHeader>

        <SidebarContent className="px-3 py-4 group-data-[state=collapsed]/sidebar:px-2">
          <SidebarMenu>
            {SIDEBAR_ITEMS.map(({ href, label, icon: Icon }) => (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === href}
                  title={label}
                  aria-label={label}
                  className="min-h-10 text-slate-600 data-[active=true]:bg-primary-muted data-[active=true]:text-primary"
                >
                  <Link href={href}>
                    <Icon aria-hidden="true" />
                    <span>{label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>

        <SidebarFooter className="border-slate-200">
          <UserPopover />
        </SidebarFooter>
      </Sidebar>

      <SidebarMain className="bg-slate-50">
        <header className="flex min-h-16 items-center gap-3 border-b border-slate-200 bg-background px-3 lg:hidden">
          <AppSidebarToggle />

          <span className="text-base font-semibold text-slate-900">
            {pageTitle}
          </span>
        </header>

        <div className="p-5 sm:p-8">{children}</div>
      </SidebarMain>
    </SidebarProvider>
  );
}
