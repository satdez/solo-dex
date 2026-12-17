import type { Metadata, Viewport } from "next";
import { fontVars } from "./fonts";
import { ThemeProvider } from "@/lib/theme";
import { themeBootScript } from "@/lib/theme-boot";
import { AppSwitcher } from "@/components/app-switcher";
import "./globals.css";

export const metadata: Metadata = { title: "Solo · theme lab", icons: { icon: "/solo-lime.svg" } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVars} data-theme="vivid" data-mode="dark" data-brand="lime" data-banner="abyss" data-banner-tone="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <ThemeProvider>
          {children}
          <AppSwitcher />
        </ThemeProvider>
      </body>
    </html>
  );
}
