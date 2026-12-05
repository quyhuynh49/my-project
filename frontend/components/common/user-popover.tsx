"use client";

import { useUser } from "@/features/auth/hooks/use-user";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useLogout } from "@/features/auth/hooks/use-logout";
import IcLogout from "../icons/IcLogout";

const accountLinks = [
  { href: "/profile", label: "Profile" },
  { href: "/settings", label: "Settings" },
];

export function UserPopover() {
  const { data: user } = useUser();
  const { mutate: logout, isPending: loggingOut, error } = useLogout();

  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { closeMobileSidebar } = useSidebar();
  if (!user) return null;

  const name = [user.first_name?.trim(), user.last_name?.trim()]
    .filter(Boolean)
    .join(" ");

  const label = name || user.email;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={`User information: ${label}`}
        className="flex w-full items-center gap-3 rounded-md p-2 text-left hover:bg-muted group-data-[state=collapsed]/sidebar:justify-center"
      >
        <span className="min-w-0 group-data-[state=collapsed]/sidebar:hidden">
          <span className="block truncate text-sm font-medium">{label}</span>

          {name && (
            <span className="block truncate text-xs text-muted-foreground">
              {user.email}
            </span>
          )}
        </span>
      </PopoverTrigger>

      <PopoverContent
        side="top"
        align="start"
        className="w-72 rounded-3xl border-slate-200 bg-background p-2 shadow-lg"
      >
        <div className="flex items-center gap-3 px-4 py-4">
          <div className="min-w-0 flex-1">
            <PopoverTitle
              className="truncate text-[15px] font-medium"
              title={label}
            >
              {label}
            </PopoverTitle>

            {name && (
              <PopoverDescription
                className="mt-0.5 truncate text-xs"
                title={user.email}
              >
                {user.email}
              </PopoverDescription>
            )}
          </div>
        </div>

        <div className="mx-4 border-t border-slate-200" />

        <nav aria-label="Account" className="space-y-1 py-2">
          {accountLinks.map(({ href, label: linkLabel }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              onClick={() => {
                setOpen(false);
                closeMobileSidebar();
              }}
              className="flex min-h-11 items-center gap-3 rounded-xl px-4 text-[15px] text-slate-700 transition-colors hover:bg-muted hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-primary-muted aria-[current=page]:text-primary"
            >
              {linkLabel}
            </Link>
          ))}
        </nav>

        <div className="mx-4 border-t border-slate-200" />

        <div className="pt-2">
          <Button
            type="button"
            variant="text"
            fullWidth
            disabled={loggingOut}
            isLoading={loggingOut}
            loadingText="Logging out"
            onClick={() => logout()}
            className="h-11 justify-start gap-3 rounded-xl px-4 text-[15px] font-normal text-slate-700 hover:bg-muted hover:text-slate-900 [&_svg]:size-5"
          >
            {!loggingOut && <IcLogout aria-hidden="true" />}
            {loggingOut ? "Logging out..." : "Log out"}
          </Button>

          {error && (
            <p role="alert" className="px-4 pb-2 pt-1 text-xs text-red-600">
              {error.message}
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
