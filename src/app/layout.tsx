import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Providers } from "@/components/providers";
import "./globals.css";
import "./contact.css";
import "./career.css";
import "./projects.css";
import "./education.css";
import "./footer.css";
import "./welcome.css";
import "./journal.css";
import "./presentation.css";

const geistSans = localFont({
  src: "./fonts/geist-latin.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "swap",
});

const geistMono = localFont({
  src: "./fonts/geist-mono-latin.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Sergio Ciudad Ora · Bachiller en Ingeniería de Sistemas | UCV",
  description:
    "Bachiller en Ingeniería de Sistemas por la Universidad César Vallejo. Desarrollo con ASP.NET Core, Django REST Framework, React y Vue.js. Análisis con SQL, Excel y Power BI.",
  keywords: [
    "Sergio Ciudad Ora",
    "Universidad César Vallejo",
    "C# ASP.NET Core",
    "Python FastAPI Django",
    "React Next.js TypeScript",
    "LightGBM",
    "Lima Perú",
  ],
  authors: [{ name: "Sergio Alessandro Ciudad Ora" }],
  openGraph: {
    title: "Sergio Ciudad Ora — Bachiller en Ingeniería de Sistemas",
    description:
      "Bachiller en Ingeniería de Sistemas por la Universidad César Vallejo. Experiencia profesional, proyectos y formación.",
    type: "website",
    locale: "es_PE",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0c0e" },
    { media: "(prefers-color-scheme: light)", color: "#f6f5f0" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
