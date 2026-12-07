import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Providers } from "@/app/providers";
import { siteConfig } from "@/config/site";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const siteTitle = "Rosé Reverie | L'élégance dans chaque détail";
const siteDescription =
  "Découvrez l'univers raffiné de Rosé Reverie — salon de coiffure & beauté où chaque détail respire l'élégance et le luxe.";

export const metadata: Metadata = {
  ...(siteConfig.url ? { metadataBase: new URL(siteConfig.url) } : {}),
  title: {
    default: siteTitle,
    template: "%s | Rosé Reverie",
  },
  description: siteDescription,
  keywords: [
    "salon de beauté",
    "salon de coiffure",
    "coiffure",
    "coloration",
    "balayage",
    "rose reverie",
    "beauté",
  ],
  ...(siteConfig.url
    ? {
        alternates: {
          canonical: "/",
        },
      }
    : {}),
  openGraph: {
    type: "website",
    locale: "fr_FR",
    alternateLocale: ["en_US", "es_ES"],
    siteName: siteConfig.name,
    title: siteTitle,
    description: siteDescription,
    ...(siteConfig.url ? { url: siteConfig.url } : {}),
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 800,
        alt: "Rosé Reverie — Salon de Coiffure & Beauté",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: [siteConfig.ogImage],
  },
  robots: {
    index: true,
    follow: true,
  },
};

function buildStructuredData() {
  const imageUrl = siteConfig.url
    ? `${siteConfig.url}${siteConfig.ogImage}`
    : siteConfig.ogImage;

  const sameAs = Object.values(siteConfig.contact.socials).filter(
    (href): href is string => Boolean(href)
  );

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: siteConfig.name,
        description: siteDescription,
        inLanguage: ["fr", "en", "es"],
        ...(siteConfig.url ? { url: siteConfig.url } : {}),
      },
      {
        "@type": "HairSalon",
        name: siteConfig.name,
        description: siteDescription,
        image: imageUrl,
        ...(siteConfig.url ? { url: siteConfig.url } : {}),
        ...(siteConfig.contact.phone ? { telephone: siteConfig.contact.phone } : {}),
        ...(sameAs.length > 0 ? { sameAs } : {}),
      },
    ],
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = buildStructuredData();

  return (
    <html lang="fr" className="scroll-smooth">
      <body
        className={`${cormorant.variable} ${dmSans.variable} font-sans antialiased bg-background text-foreground`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Providers>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
