import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { OwlPostBanner } from "../components/OwlPostBanner";
import { MagicParticles } from "../components/MagicParticles";

export const metadata: Metadata = {
  metadataBase: new URL('https://codathon2k26.vercel.app'),
  title: "Codathon 2K26 | ANJAC Department of Computer Application",
  description: "National Level Codathon 2K26, Dept. of Computer Application (UG & PG), Ayya Nadar Janaki Ammal College (Autonomous). Teams of 3, C++ & Java, 3 rounds, real cash prizes on Jan 10, 2026!",
  keywords: ["Codathon 2K26", "ANJAC Codathon", "Coding Contest", "ANJAC Computer Application", "Programming Contest", "National Level Hackathon"],
  openGraph: {
    title: "Codathon 2K26 | ANJAC Department of Computer Application",
    description: "National Level Codathon 2K26 on January 10, 2026 at PG Lab, ANJAC. Teams of 3 competing for the Grand Code Cup in C++ and Java!",
    url: "https://codathon2k26.vercel.app/",
    siteName: "Codathon 2K26",
    images: [
      {
        url: "/hp-assets/anjac-hero-bg.jpg",
        width: 1200,
        height: 630,
        alt: "Codathon 2K26 - ANJAC National Level Coding Championship",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Codathon 2K26 | ANJAC Department of Computer Application",
    description: "National Level Codathon 2K26 on January 10, 2026 at PG Lab, ANJAC. Teams of 3 competing in C++ and Java!",
    images: ["/hp-assets/anjac-hero-bg.jpg"],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;800;900&family=Cinzel+Decorative:wght@700;900&family=Playfair+Display:ital,wght@0,400;0,700;1,400;1,700&family=UnifrakturMaguntia&family=MedievalSharp&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        {/* Harry Potter logo inspired font for hero headings */}
        <style dangerouslySetInnerHTML={{ __html: `
          .hp-title-font {
            font-family: 'UnifrakturMaguntia', 'Cinzel Decorative', cursive;
            background: linear-gradient(180deg, #fff4b0 0%, #ffd700 25%, #c5a059 55%, #8b6914 80%, #ffd700 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            filter: drop-shadow(1px 3px 6px rgba(0,0,0,0.9));
            text-shadow: none;
          }
          .hp-section-title {
            font-family: 'Cinzel Decorative', 'Cinzel', serif;
          }
          .lg-show { display: none !important; }
          @media (min-width: 1024px) { .lg-show { display: block !important; } }
        `}} />

        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body className="magic-stars-bg min-h-screen flex flex-col antialiased">
        <MagicParticles />
        <OwlPostBanner />
        <Navbar />
        <main className="flex-1 relative z-20">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
