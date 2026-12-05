import { cva } from "class-variance-authority";

export const buttonVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2",
    "whitespace-nowrap rounded-md font-medium",
    "transition-colors duration-150",
    "outline-none",

    "focus-visible:ring-2",
    "focus-visible:ring-primary/30",
    "focus-visible:ring-offset-2",

    "disabled:pointer-events-none disabled:opacity-50",

    "[&_svg]:pointer-events-none",
    "[&_svg]:size-4",
    "[&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        contained: [
          "bg-primary text-primary-foreground",
          "hover:bg-primary-hover",
        ],

        outlined: [
          "border border-primary",
          "bg-transparent text-primary",
          "hover:bg-primary-muted",
        ],

        text: ["bg-transparent text-primary", "hover:bg-primary-muted"],
      },

      size: {
        sm: "h-8 px-3 text-sm",
        md: "h-10 px-4 text-sm",
        lg: "h-11 px-6 text-base",
        icon: "size-10 p-0",
      },

      fullWidth: {
        true: "w-full",
      },
    },

    defaultVariants: {
      variant: "contained",
      size: "md",
      fullWidth: false,
    },
  },
);
