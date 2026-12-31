import type { Metadata, Viewport } from 'next';
import { Geist } from 'next/font/google';

import { ThemeProvider } from 'next-themes';

import CustomSiteFooter from '@/components/custom/custom-site-footer';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { THEME_SCRIPT } from '@/lib/theme-script';

import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: { default: 'Tracker', template: '%s | Tracker' },
  description: 'Know what is safe to spend before your next payday.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f1f1f2' },
    { media: '(prefers-color-scheme: dark)', color: '#161618' },
  ],
};

const RootLayout = ({ children }: LayoutProps<'/'>) => (
  <html
    lang="en"
    className={`${geistSans.variable} h-full antialiased`}
    suppressHydrationWarning
  >
    <head>
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
    </head>
    <body
      suppressHydrationWarning
      className="flex min-h-full flex-col max-md:has-[[data-bottom-nav]]:pb-[calc(5.5rem+env(safe-area-inset-bottom))]"
    >
      <ThemeProvider attribute="class" defaultTheme="light" disableTransitionOnChange>
        <TooltipProvider>{children}</TooltipProvider>
        <CustomSiteFooter />
        <Toaster
          position="bottom-right"
          mobileOffset={{ bottom: 'calc(5.5rem + env(safe-area-inset-bottom))' }}
          visibleToasts={3}
          duration={5000}
          closeButton
          toastOptions={{
            classNames: {
              toast: 'cn-toast font-sans! shadow-none!',
              success: 'border-success! bg-success-surface! text-success!',
              info: 'border-info! bg-info-surface! text-info!',
              error: 'border-destructive! bg-destructive-surface! text-destructive!',
              title: 'text-base!',
              description: 'text-sm! text-foreground!',
              actionButton: 'h-12! rounded-lg! px-4! text-base!',
              closeButton:
                'static! order-last! -my-2! -mr-2! size-12! shrink-0! transform-none! border-transparent! bg-transparent! text-inherit! hover:bg-foreground/10! [&_svg]:size-6',
            },
          }}
        />
      </ThemeProvider>
    </body>
  </html>
);

export default RootLayout;
