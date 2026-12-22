import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "./providers";

const title = "Habit Tracker";
const description = "Track daily habits, follow your streaks and review your progress throughout the year.";

export const metadata: Metadata = {
  applicationName: title,
  title,
  description,
  icons: { icon: "/habit-tracker.svg" },
  openGraph: { title, description, siteName: title, type: "website" },
  twitter: { card: "summary", title, description },
};

export const viewport: Viewport = {
  themeColor: "#111313",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
