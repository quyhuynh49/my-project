import type { VariantProps } from "class-variance-authority";
import type * as React from "react";

import type { inputFieldVariants } from "./input.variants";

export type InputSize = NonNullable<
  VariantProps<typeof inputFieldVariants>["size"]
>;

export type InputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "size"
> &
  Pick<VariantProps<typeof inputFieldVariants>, "size"> & {
    /**
     * Label phía trên input.
     * Không truyền prop này nếu muốn input không có label.
     */
    label?: React.ReactNode;

    /**
     * Nội dung phía dưới input.
     * Có thể là mô tả hoặc error message.
     */
    helperText?: React.ReactNode;

    /**
     * Trạng thái lỗi.
     */
    error?: boolean;

    /**
     * Icon hoặc element nằm bên trái input.
     */
    startAdornment?: React.ReactNode;

    /**
     * Icon, button hoặc element nằm bên phải input.
     */
    endAdornment?: React.ReactNode;

    /**
     * Class wrapper ngoài cùng gồm label, input và helper text.
     */
    containerClassName?: string;

    /**
     * Class của wrapper chứa input và adornments.
     */
    fieldClassName?: string;

    /**
     * Class của label.
     */
    labelClassName?: string;

    /**
     * Class wrapper cho startAdornment.
     */
    startAdornmentClassName?: string;

    /**
     * Class wrapper cho endAdornment.
     */
    endAdornmentClassName?: string;

    /**
     * Class của helper hoặc error text.
     */
    helperTextClassName?: string;
  };
