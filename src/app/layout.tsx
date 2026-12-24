import React, { Suspense } from "react";
import type { Metadata } from "next";
import {
  Be_Vietnam_Pro,
  Space_Grotesk,
  JetBrains_Mono,
  Patrick_Hand,
  Great_Vibes,
} from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/shared/ThemeProvider";
import { ToastProvider } from "@/components/shared/ToastProvider";
import { NavigationProgress } from "@/components/shared/NavigationProgress";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600"],
  variable: "--font-be-vietnam-pro",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["vietnamese", "latin"],
  weight: ["600", "700"],
  variable: "--font-space-grotesk",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "600"],
  variable: "--font-jetbrains-mono",
});

const greatVibes = Great_Vibes({
  subsets: ["latin", "vietnamese"],
  weight: ["400"],
  variable: "--font-great-vibes",
});

const patrickHand = Patrick_Hand({
  subsets: ["vietnamese", "latin"],
  weight: ["400"],
  variable: "--font-patrick-hand",
});

export const metadata: Metadata = {
  title: {
    default: "nhuthang. — Network Engineer Portfolio, Lab & Blog",
    template: "%s | nhuthang.",
  },
  description:
    "Network engineer. Ghi lại những gì học được, các bài lab mạng, CV và một góc nhỏ để tâm sự.",
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('nt-theme');
    if (saved === 'dark') document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${beVietnamPro.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} ${patrickHand.variable} ${greatVibes.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen flex flex-col">
        <ThemeProvider>
          <Suspense fallback={null}>
            <NavigationProgress />
          </Suspense>
          <ToastProvider>{children}</ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
