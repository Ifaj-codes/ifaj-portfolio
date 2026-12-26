import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { PROFILE } from "@/data/portfolio";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

const editorial = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-editorial",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ifaj-portfolio.vercel.app"),
  title: `${PROFILE.name} — ${PROFILE.role}`,
  description: PROFILE.tagline,
  keywords: [
    PROFILE.name,
    "Full-Stack Software Engineer",
    "Next.js",
    "TypeScript",
    "React",
    "Django",
    "PostgreSQL",
    "BAIUST CSE",
    "Portfolio",
  ],
  alternates: {
    canonical: "https://ifaj-portfolio.vercel.app",
  },
  openGraph: {
    title: `${PROFILE.name} — ${PROFILE.role}`,
    description: PROFILE.tagline,
    url: "https://ifaj-portfolio.vercel.app",
    siteName: PROFILE.name,
    type: "website",
    images: [
      {
        url: "/og-cover.png",
        width: 1200,
        height: 630,
        alt: `${PROFILE.name} — ${PROFILE.role}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${PROFILE.name} — ${PROFILE.role}`,
    description: PROFILE.tagline,
    images: ["/og-cover.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="paper"
      className={`${geist.variable} ${geistMono.variable} ${editorial.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full">
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('ifaj-appearance');if(t==='dark'||t==='paper'){document.documentElement.setAttribute('data-theme',t);}}catch(e){}`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: PROFILE.name,
              url: "https://ifaj-portfolio.vercel.app",
              email: `mailto:${PROFILE.email}`,
              jobTitle: PROFILE.role,
              address: {
                "@type": "PostalAddress",
                addressLocality: "Cumilla",
                addressCountry: "BD",
              },
              alumniOf: {
                "@type": "CollegeOrUniversity",
                name: "Bangladesh Army International University of Science and Technology (BAIUST)",
              },
              sameAs: [PROFILE.github, PROFILE.linkedin],
              knowsAbout: ["TypeScript", "Next.js", "React", "Python", "Django", "PostgreSQL", "MongoDB"],
            }),
          }}
        />
        {children}
      </body>
    </html>
  );
}
