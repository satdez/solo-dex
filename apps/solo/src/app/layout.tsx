import type { Metadata, Viewport } from "next";
import { fontVars } from "./fonts";
import { ThemeProvider } from "@/lib/theme";
import { themeBootScript } from "@/lib/theme-boot";
import { AppSwitcher } from "@/components/app-switcher";
import "./globals.css";

export const metadata: Metadata = { title: "Solo · theme lab", icons: { icon: "/solo-lime.svg" } };
// resizes-content: on Android the app shrinks to the space above the keyboard, so fields and their buttons stay in view
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", interactiveWidget: "resizes-content" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVars} data-theme="vivid" data-mode="dark" data-brand="lime" data-banner="arches" data-banner-tone="light" suppressHydrationWarning>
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
