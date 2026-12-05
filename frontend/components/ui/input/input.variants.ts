import { cva } from "class-variance-authority";

export const inputFieldVariants = cva(
  [
    "flex w-full items-center rounded-md border bg-white",
    "transition-[border-color,box-shadow,background-color]",
    "focus-within:ring-2 focus-within:ring-offset-0",
  ],
  {
    variants: {
      size: {
        sm: "min-h-8 gap-2 px-2.5",
        md: "min-h-10 gap-2.5 px-3",
        lg: "min-h-12 gap-3 px-4",
      },

      invalid: {
        true: [
          "border-red-500",
          "focus-within:border-red-500",
          "focus-within:ring-red-100",
        ],

        false: [
          "border-slate-300",
          "hover:border-slate-400",
          "focus-within:border-slate-500",
          "focus-within:ring-slate-100",
        ],
      },

      disabled: {
        true: [
          "cursor-not-allowed",
          "border-slate-200",
          "bg-slate-100",
          "opacity-70",
        ],

        false: "",
      },
    },

    defaultVariants: {
      size: "md",
      invalid: false,
      disabled: false,
    },
  },
);

export const inputControlVariants = cva(
  [
    "min-w-0 flex-1 bg-transparent text-slate-900 outline-none",
    "placeholder:text-slate-400",
    "disabled:cursor-not-allowed",
    "disabled:text-slate-500",
    "disabled:placeholder:text-slate-400",
  ],
  {
    variants: {
      size: {
        sm: "text-sm",
        md: "text-sm",
        lg: "text-base",
      },
    },

    defaultVariants: {
      size: "md",
    },
  },
);
