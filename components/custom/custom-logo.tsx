import type { SVGProps } from 'react';

type CustomLogoProps = Omit<SVGProps<SVGSVGElement>, 'viewBox' | 'children'> & {
  size?: number;
  title?: string;
};

const CustomLogo = ({ size = 32, title = 'Tracker', ...props }: CustomLogoProps) => {
  const isDecorative = title === '';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      role={isDecorative ? undefined : 'img'}
      aria-label={isDecorative ? undefined : title}
      aria-hidden={isDecorative ? true : undefined}
      {...props}
    >
      <rect width="96" height="96" rx="22" className="fill-surface-dark" />
      <path
        d="M22 68L40 50L53 60L72 32"
        fill="none"
        className="stroke-brand-bright"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="72" cy="32" r="8" className="fill-surface-dark-foreground" />
    </svg>
  );
};

export default CustomLogo;
