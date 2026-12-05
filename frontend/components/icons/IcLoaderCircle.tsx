import { SVGProps } from "react";

type CProps = SVGProps<SVGSVGElement>;

function IcLoaderCircle(props: CProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="32"
      height="32"
      viewBox="0 0 24 24"
      {...props}
    >
      <path
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M21 12a9 9 0 1 1-6.219-8.56"
      />
    </svg>
  );
}

export default IcLoaderCircle;
