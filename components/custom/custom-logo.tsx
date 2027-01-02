import type { SVGProps } from 'react';

type CustomLogoProps = Omit<SVGProps<SVGSVGElement>, 'viewBox' | 'children'> & {
  size?: number;
  title?: string;
  animated?: boolean;
};

const CustomLogo = ({ size = 32, title = 'Tracker', animated = false, ...props }: CustomLogoProps) => {
  const isDecorative = title === '';
  const lineMotion = animated ? 'animate-logo-line motion-reduce:animate-none' : '';
  const dotMotion = animated
    ? 'origin-center [transform-box:fill-box] animate-logo-dot motion-reduce:animate-none'
    : '';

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
        pathLength={100}
        strokeDasharray={animated ? 100 : undefined}
        className={`stroke-brand-bright ${lineMotion}`}
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="72" cy="32" r="8" className={`fill-surface-dark-foreground ${dotMotion}`} />
    </svg>
  );
};

export default CustomLogo;
