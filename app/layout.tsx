import type { Metadata, Viewport } from 'next';
import { Archivo, Martian_Mono } from 'next/font/google';
import localFont from 'next/font/local';
import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';
import { getPageSocialMetadata, HOME_DESCRIPTION } from '@/lib/seo';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import './globals.css';

// `subsets` only decides what is preloaded: the latin-ext face is still
// declared and loads on demand. No page text needs it today (ɔ comes from the
// open-o font below), so preloading its 86 KB on every page only delayed LCP.
const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-archivo',
  display: 'swap',
});

/**
 * Archivo has no open o (ɔ, Ɔ), which Bɔdo needs. This two-glyph font is built
 * from Archivo's own c and C, mirrored across the full weight and width range,
 * and limited by unicode-range so it only ever draws those two letters. It sits
 * first in the font stacks, ahead of Archivo's Arial-based fallback.
 * Source and licence: app/fonts/README.md.
 */
const archivoOpenO = localFont({
  src: './fonts/archivo-open-o.woff2',
  variable: '--font-open-o',
  weight: '100 900',
  style: 'normal',
  display: 'swap',
  adjustFontFallback: false,
  declarations: [
    { prop: 'unicode-range', value: 'U+0186, U+0254' },
    { prop: 'font-stretch', value: '62% 125%' },
  ],
});

const martianMono = Martian_Mono({
  subsets: ['latin'],
  variable: '--font-martian',
  display: 'swap',
});

const defaultTitle = 'Theophilus Paintsil | Software Engineer, Application Security & DevSecOps';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: defaultTitle,
    template: `%s | ${SITE_NAME}`,
  },
  description: HOME_DESCRIPTION,
  applicationName: SITE_NAME,
  referrer: 'strict-origin-when-cross-origin',
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: {
    canonical: '/',
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  ...getPageSocialMetadata({
    title: defaultTitle,
    description: HOME_DESCRIPTION,
    path: '/',
  }),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f4f0e8',
  colorScheme: 'light',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-GB" className={`${archivoOpenO.variable} ${archivo.variable} ${martianMono.variable}`}>
      <body>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
