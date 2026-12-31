import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import packageInfo from '@/package.json';

const PERSON = {
  name: 'Art Lisboa',
  jobTitle: 'Software Engineer',
  tagline: 'I build web apps that make everyday tasks easier.',
  openTo: 'Full-time / freelance work / Part-Time',
  email: 'lisboamillen30@gmail.com',
  github: { label: 'github.com/hell0-fri3nd', url: 'https://github.com/hell0-fri3nd/' },
  linkedin: {
    label: 'linkedin.com/in/art-lisboa',
    url: 'https://www.linkedin.com/in/art-lisboa/',
  },
} as const;

const STACK = ['Next.js', 'TypeScript', 'shadcn/ui', 'LangChain', 'PostgreSQL', 'Docker'] as const;

const ICON_PATHS = {
  github:
    'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  linkedin:
    'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  gmail:
    'M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z',
} as const;

type ConnectLink = {
  href: string;
  label: string;
  path: string;
  isExternal: boolean;
};

const LINKS: ConnectLink[] = [
  { href: PERSON.github.url, label: PERSON.github.label, path: ICON_PATHS.github, isExternal: true },
  {
    href: PERSON.linkedin.url,
    label: PERSON.linkedin.label,
    path: ICON_PATHS.linkedin,
    isExternal: true,
  },
  { href: `mailto:${PERSON.email}`, label: PERSON.email, path: ICON_PATHS.gmail, isExternal: false },
];

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: PERSON.name,
  jobTitle: PERSON.jobTitle,
  description: PERSON.tagline,
  email: `mailto:${PERSON.email}`,
  sameAs: [PERSON.github.url, PERSON.linkedin.url],
};

const CustomFooterLogo = () => (
  <Link
    href="/"
    aria-label={`${PERSON.name}, home`}
    className="inline-flex min-h-11 items-center gap-3 text-lg font-semibold text-foreground"
  >
    <svg
      viewBox="0 0 48 48"
      width={32}
      height={32}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="square"
      aria-hidden="true"
      className="shrink-0 text-primary"
    >
      <path d="M24 6v8" />
      <rect x="7" y="14" width="34" height="27" />
      <circle cx="18" cy="25" r="2.5" />
      <circle cx="30" cy="25" r="2.5" />
      <path d="M19 33h10" />
    </svg>
    <span>{PERSON.name}</span>
  </Link>
);

const CustomSiteFooter = () => (
  <footer className="@container w-full border-t border-border">
    <div className="w-full px-4 py-8 md:px-8 md:py-12">
      <div className="grid grid-cols-1 gap-8 @2xl:grid-cols-[minmax(0,1fr)_auto] @2xl:gap-12">
        <div className="min-w-0">
          <CustomFooterLogo />
          <p className="mt-4 max-w-[26rem] text-sm">{PERSON.tagline}</p>
          <p className="mt-3 text-xs text-muted-foreground">Open to [{PERSON.openTo}]</p>
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-medium">Connect</h2>
          <ul className="mt-3 flex flex-col gap-2 lg:gap-1">
            {LINKS.map(({ href, label, path, isExternal }) => (
              <li key={href}>
                <a
                  href={href}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  className="inline-flex min-h-11 max-w-full items-center gap-2 text-sm underline-offset-4 hover:text-primary hover:underline lg:min-h-8"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="size-4 shrink-0"
                  >
                    <path d={path} />
                  </svg>
                  <span className="min-w-0 break-words">{label}</span>
                  {isExternal ? <span className="sr-only">(opens in a new tab)</span> : null}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Separator className="mt-8" />
      <div className="flex flex-col gap-3 pt-5 @2xl:flex-row @2xl:items-center @2xl:justify-between">
        <p className="min-w-0 text-xs text-muted-foreground">
          © 2026 {PERSON.name} · Built with {new Intl.ListFormat('en-GB').format(STACK)}
        </p>
        <p className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
          Version
          <Badge
            variant="secondary"
            className="border-input text-xs font-normal text-foreground tabular-nums"
          >
            {packageInfo.version}
          </Badge>
        </p>
      </div>
    </div>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(STRUCTURED_DATA).replace(/</g, '\\u003c'),
      }}
    />
  </footer>
);

export default CustomSiteFooter;
