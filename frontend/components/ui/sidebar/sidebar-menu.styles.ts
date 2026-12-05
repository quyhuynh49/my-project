import { cva } from "class-variance-authority";

export const sidebarMenuButtonVariants = cva(
  [
    "flex min-h-9 w-full items-center gap-3 rounded-md px-3 py-2",
    "text-left text-sm transition-colors",
    "hover:bg-muted focus-visible:outline-none",
    "focus-visible:ring-2 focus-visible:ring-ring",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&>svg]:size-4 [&>svg]:shrink-0 [&>span]:truncate",
    "group-data-[state=collapsed]/sidebar:justify-center",
    "group-data-[state=collapsed]/sidebar:px-2",
    "group-data-[state=collapsed]/sidebar:[&>span]:hidden",
  ],
  {
    variants: {
      variant: {
        default: "",
        outline: "border",
      },
      active: {
        true: "bg-muted font-medium",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      active: false,
    },
  },
);
