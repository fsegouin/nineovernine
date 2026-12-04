import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { MotionPreferences } from "@/components/MotionPreferences";
import { getContent } from "@/lib/content";
import { defaultLocale } from "@/lib/locales";
import { fontVariables } from "@/lib/fonts";
import { THEME_SCRIPT } from "@/lib/document";
import "../globals.css";

export { viewport } from "@/lib/document";

export const metadata: Metadata = {
  title: `9 | ${getContent(defaultLocale).meta.title}`,
};

// /9 sits outside app/[locale], so it is its own root layout
export default function NineLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${fontVariables} antialiased`}>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <MotionPreferences>{children}</MotionPreferences>
        <Analytics />
      </body>
    </html>
  );
}
