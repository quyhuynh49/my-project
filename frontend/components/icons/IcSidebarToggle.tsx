import type { SVGProps } from "react";

type IcSidebarToggleProps = SVGProps<SVGSVGElement> & {
  expanded?: boolean;
};

export default function IcSidebarToggle({
  expanded = false,
  ...props
}: IcSidebarToggleProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      {...props}
    >
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M9 3v18" />
      <path d={expanded ? "m16 9-3 3 3 3" : "m14 9 3 3-3 3"} />
    </svg>
  );
}
