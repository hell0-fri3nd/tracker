import type { SVGProps } from "react";

type CustomLogoProps = Omit<SVGProps<SVGSVGElement>, "viewBox" | "children"> & {
  /** Rendered width and height in CSS pixels. */
  size?: number;
  /** Accessible name. Pass an empty string when the logo sits next to the app name. */
  title?: string;
};

export function CustomLogo({ size = 32, title = "Tracker", ...props }: CustomLogoProps) {
  const decorative = title === "";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : title}
      aria-hidden={decorative ? true : undefined}
      {...props}
    >
      <rect width="96" height="96" rx="22" fill="#1D1D1F" />
      <path
        d="M22 68L40 50L53 60L72 32"
        fill="none"
        stroke="#D2AC47"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="72" cy="32" r="8" fill="#F1F1F2" />
    </svg>
  );
}
