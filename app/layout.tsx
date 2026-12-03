import { ThemeProvider } from 'next-themes'
import './globals.css'
import Script from 'next/script'
import type { Metadata } from 'next'
import { Inter, Sora } from 'next/font/google'
import Footer from '@/components/Footer'
import PoweredByOtprent from '@/components/PoweredByOtprent'
import PostHogProvider from '@/components/PostHogProvider'
import GoogleAnalytics from '@/components/GoogleAnalytics'
import ConsentProvider from '@/components/ConsentProvider'
import { BUSINESS_REGISTRATION_NUMBER, GOOGLE_BUSINESS_PROFILE_URL, SITE_URL, SOCIAL_LINKS, WHATSAPP_LINK } from '@/lib/constants'

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
})

const sora = Sora({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sora',
  display: 'swap',
})

// Dynamic metadata configuration
export const metadata: Metadata = {
  title: {
    default: 'Fonestack Phones & Repairs in Lagos',
    template: `%s | Fonestack`,
  },
  description: 'Buy verified new and fairly used phones and get expert repairs at Fonestack, Computer Village, Ikeja. Transparent prices and CreditDirect BNPL.',
  authors: [{ name: 'Fonestack' }],
  creator: 'Fonestack',
  publisher: 'Fonestack',
  formatDetection: {
    telephone: true,
    date: true,
    address: true,
    email: true,
  },
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: 'website',
    locale: 'en_NG',
    url: SITE_URL,
    title: 'Fonestack Phones & Repairs in Lagos',
    description: 'Buy verified new and fairly used phones and get expert repairs at Fonestack, Computer Village, Ikeja. Transparent prices and CreditDirect BNPL.',
    siteName: 'Fonestack',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Fonestack smartphones and phone repairs in Computer Village, Ikeja, Lagos',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Fonestack Phones & Repairs in Lagos',
    description: 'Buy verified new and fairly used phones and get expert repairs at Fonestack, Computer Village, Ikeja. Transparent prices and CreditDirect BNPL.',
    creator: '@fonestack',
    site: '@fonestack',
    images: [
      {
        url: '/og-image.png',
        alt: 'Fonestack smartphones and phone repairs in Computer Village, Ikeja, Lagos',
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

// Organization Schema
const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  additionalType: 'https://schema.org/ElectronicsStore',
  '@id': `${SITE_URL}/#organization`,
  name: 'Fonestack',
  alternateName: 'Fonestack Phones & Repairs',
  url: SITE_URL,
  hasMap: GOOGLE_BUSINESS_PROFILE_URL,
  logo: `${SITE_URL}/logo.png`,
  description: 'Premium smartphones and expert repair services in Computer Village, Ikeja, Lagos.',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Otigba St, Computer Village',
    addressLocality: 'Ikeja',
    addressRegion: 'Lagos',
    postalCode: '100271',
    addressCountry: 'NG',
  },
  // TODO: Add the exact shop number from the Google Business Profile when available.
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 6.6048,
    longitude: 3.3490,
  },
  telephone: '+2349029928322',
  email: 'info@fonestack.com.ng',
  priceRange: '₦₦₦',
  openingHours: [
    'Mo-Fr 09:00-18:00',
    'Sa 10:00-16:00',
  ],
  sameAs: [
    WHATSAPP_LINK,
    SOCIAL_LINKS.instagram,
    SOCIAL_LINKS.snapchat,
  ],
  identifier: {
    '@type': 'PropertyValue',
    propertyID: 'businessRegistration',
    value: BUSINESS_REGISTRATION_NUMBER,
  },
  image: `${SITE_URL}/og-image.png`,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" suppressHydrationWarning className={`${inter.variable} ${sora.variable}`}>
      <head>
        {/* Google Site Verification */}
        <meta name="google-site-verification" content="bCa9t2i35MLBQeEsscB2atPqhE1UN0i_XRvJLoguSr4" />

        {/* Preconnect for performance */}
        <link rel="preconnect" href={SITE_URL} />
        
        {/* Favicons */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        
        {/* Theme color */}
        <meta name="theme-color" content="#050505" />
        <meta name="msapplication-TileColor" content="#050505" />
        
        {/* Structured Data */}
        <Script
          id="organization-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
      </head>
      <body className="font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <ConsentProvider>
            <PostHogProvider>
              <GoogleAnalytics />
              {children}
              <Footer />
              <PoweredByOtprent />
            </PostHogProvider>
          </ConsentProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}