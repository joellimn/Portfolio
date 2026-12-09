import type { Metadata } from "next";
import { Host_Grotesk, Montserrat, Source_Sans_3 } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { OPENING_SEEN_ATTR, OPENING_SEEN_KEY } from "@/lib/opening";
import "./globals.css";

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: "300",
  style: ["normal", "italic"],
  variable: "--font-source-sans",
  display: "swap",
});

const hostGrotesk = Host_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-host-family",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-montserrat-family",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.joellim.co"),
  title: "Joel Lim",
  description: "Joel Lim",
  manifest: "/site.webmanifest",
  openGraph: {
    title: "Joel Lim",
    description: "Joel Lim",
    type: "website",
    locale: "en_US",
    siteName: "Joel Lim",
  },
  twitter: {
    card: "summary_large_image",
    title: "Joel Lim",
    description: "Joel Lim",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${sourceSans.variable} ${montserrat.variable} ${hostGrotesk.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(location.pathname==="/")history.scrollRestoration="manual";if(sessionStorage.getItem("${OPENING_SEEN_KEY}")==="1")document.documentElement.setAttribute("${OPENING_SEEN_ATTR}","")}catch(e){}})()`,
          }}
        />
        <link
          rel="icon"
          type="image/png"
          href="/favicon-96x96.png?v=5"
          sizes="96x96"
        />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=5" />
        <link rel="shortcut icon" href="/favicon.ico?v=5" />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png?v=5"
        />
        <link rel="manifest" href="/site.webmanifest?v=5" />
      </head>
      <body className="min-h-full bg-white font-sans font-light text-foreground">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
