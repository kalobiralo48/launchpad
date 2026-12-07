import type { Metadata } from "next";
import type { JSX, ReactNode } from "react";

import { PwaRegister } from "@/features/pwa";
import { DialogProvider } from "@/shared/components/dialogs/dialog-provider";
import { ThemeWatcher } from "@/shared/components/providers/theme-watcher";
import { TooltipProvider } from "@/shared/components/ui/tooltip";
import {
  fontDisplay,
  fontSans,
  fontSecondary,
  geistMono,
  geistSans,
  merriweatherHeading,
} from "@/shared/lib/fonts";
import { THEME_BOOTSTRAP_SCRIPT } from "@/shared/lib/theme";
import { cn } from "@/shared/lib/utils";

import "./globals.css";


export const metadata: Metadata = {
  title: "Launchpad — Next.js Full-Stack Starter Kit",
  description:
    "A production-ready Next.js starter kit with everything you need to build, launch, and scale your product — faster.",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "h-full",
        "antialiased",
        "font-sans",
        geistSans.variable,
        geistMono.variable,
        fontSans.variable,
        merriweatherHeading.variable,
        fontDisplay.variable,
        fontSecondary.variable,
      )}
    >
      <head>
        <script
          id="theme-bootstrap"
          // eslint-disable-next-line react/no-danger -- Static theme bootstrap avoids FOUC on hard reload
          dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <TooltipProvider>
          <DialogProvider>
            <ThemeWatcher />
            <PwaRegister />
            <main className="flex-1">{children}</main>
          </DialogProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
