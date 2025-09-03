import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { generateOrganizationStructuredData } from "@/lib/utils/static-generation";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { ServiceWorkerProvider } from "@/components/providers/ServiceWorkerProvider";
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: 'swap',
  preload: true,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: 'swap',
});

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://iameseriesperu.com';

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "IAME Series Perú - Karting Profesional",
    template: "%s | IAME Series Perú"
  },
  description: "Sitio oficial de IAME Series Perú, la serie de karting profesional más importante del país. Eventos, noticias, pilotos, equipos y toda la información del karting peruano.",
  keywords: [
    "karting", "IAME", "Perú", "automovilismo", "competición", "pilotos", "equipos",
    "karting profesional", "serie karting", "motorsport", "racing", "kartódromo",
    "campeonato karting", "karting Lima", "karting Peru"
  ],
  authors: [{ name: "IAME Series Perú", url: baseUrl }],
  creator: "IAME Series Perú",
  publisher: "IAME Series Perú",
  viewport: {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
    userScalable: false,
  },
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0033A0" },
    { media: "(prefers-color-scheme: dark)", color: "#0033A0" }
  ],
  colorScheme: "light",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "IAME Series Perú",
    startupImage: [
      {
        url: "/images/apple-touch-startup-image-768x1004.png",
        media: "(device-width: 768px) and (device-height: 1024px)",
      },
    ],
  },
  formatDetection: {
    telephone: false,
    date: false,
    address: false,
    email: false,
    url: false
  },
  openGraph: {
    type: "website",
    locale: "es_PE",
    url: baseUrl,
    siteName: "IAME Series Perú",
    title: "IAME Series Perú - Karting Profesional",
    description: "Sitio oficial de IAME Series Perú, la serie de karting profesional más importante del país.",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "IAME Series Perú - Karting Profesional",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@iameseriesperu",
    creator: "@iameseriesperu",
    title: "IAME Series Perú - Karting Profesional",
    description: "Sitio oficial de IAME Series Perú, la serie de karting profesional más importante del país.",
    images: ["/images/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    other: [
      { rel: "mask-icon", url: "/safari-pinned-tab.svg", color: "#0033A0" },
    ],
  },
  manifest: "/site.webmanifest",
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    yandex: process.env.YANDEX_VERIFICATION,
    yahoo: process.env.YAHOO_VERIFICATION,
  },
  alternates: {
    canonical: baseUrl,
    languages: {
      "es-PE": baseUrl,
      "es": baseUrl,
    },
  },
  category: "sports",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationStructuredData = generateOrganizationStructuredData();

  return (
    <html lang="es">
      <head>
        {/* Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationStructuredData),
          }}
        />
        
        {/* Preconnect to external domains */}
        <link rel="preconnect" href="https://res.cloudinary.com" />
        <link rel="preconnect" href="https://firebasestorage.googleapis.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        
        {/* DNS prefetch for performance */}
        <link rel="dns-prefetch" href="https://www.google-analytics.com" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        
        {/* Preload critical resources */}
        <link
          rel="preload"
          href="/images/hero-bg.jpg"
          as="image"
          type="image/jpeg"
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ErrorBoundary>
          <ServiceWorkerProvider>
            {children}
          </ServiceWorkerProvider>
        </ErrorBoundary>
        
        {/* Vercel Analytics and Speed Insights */}
        <Analytics />
        <SpeedInsights />
        
        {/* Analytics and tracking scripts */}
        {process.env.NODE_ENV === 'production' && (
          <>
            {/* Google Analytics */}
            {process.env.NEXT_PUBLIC_GA_ID && (
              <>
                <script
                  async
                  src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`}
                />
                <script
                  dangerouslySetInnerHTML={{
                    __html: `
                      window.dataLayer = window.dataLayer || [];
                      function gtag(){dataLayer.push(arguments);}
                      gtag('js', new Date());
                      gtag('config', '${process.env.NEXT_PUBLIC_GA_ID}', {
                        page_title: document.title,
                        page_location: window.location.href,
                      });
                    `,
                  }}
                />
              </>
            )}
          </>
        )}
      </body>
    </html>
  );
}
