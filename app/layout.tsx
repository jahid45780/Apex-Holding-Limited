import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, IBM_Plex_Mono } from 'next/font/google';
import { ThemeProvider } from '@/components/ThemeProvider';
import TrackingManager from '@/components/TrackingManager';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

const appUrl = process.env.APP_URL || 'https://apexholdings.com';

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: 'Apex Holdings Limited | Diversified Manufacturing & Export Group, Bangladesh',
    template: '%s | Apex Holdings Limited',
  },
  description:
    'Apex Holdings Limited manages export-oriented manufacturing and service enterprises across Textiles & Apparel, Frozen & Convenience Foods, Agro Sciences, Specialty Chemicals, and Renewable Energy.',
  keywords: [
    'Apex Holdings Limited',
    'Bangladesh manufacturing group',
    'export apparel',
    'frozen seafood',
    'Apex Foods Limited',
    'Apex Fashion Wear',
  ],
  openGraph: {
    title: 'Apex Holdings Limited | Diversified Manufacturing & Export Group, Bangladesh',
    description:
      'Managing 15+ manufacturing and export enterprises across Food, Textiles, Agro, Specialty Chemicals, and Renewable Energy from Dhaka, Bangladesh.',
    type: 'website',
    siteName: 'Apex Holdings Limited',
    images: [{ url: '/images/hero-tower.jpg', width: 1280, height: 720, alt: 'Apex Holdings Limited' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Apex Holdings Limited | Diversified Manufacturing & Export Group',
    description:
      'Managing 15+ manufacturing and export enterprises across Food, Textiles, Agro, Specialty Chemicals, and Renewable Energy.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Apex Holdings Limited',
  url: appUrl,
  foundingDate: '1998',
  email: 'info@apexholdings.com',
  telephone: '+880 9606669988',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '18 Gulshan Avenue, Shanta Skymark, Gulshan',
    addressLocality: 'Dhaka',
    postalCode: '1212',
    addressCountry: 'BD',
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var k='apex-theme',s=localStorage.getItem(k),d=s==='dark'||(!s&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;if(d){r.classList.add('dark');r.style.colorScheme='dark';}else{r.classList.remove('dark');r.style.colorScheme='light';}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${dmSans.variable} ${ibmPlexMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        suppressHydrationWarning
        className="bg-slate-50 font-sans text-slate-900 dark:bg-slate-950 dark:text-slate-100 antialiased transition-colors duration-200 selection:bg-sky-700 selection:text-white"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <ThemeProvider>
          <TrackingManager />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
