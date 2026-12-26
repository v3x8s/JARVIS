import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "J.A.R.V.I.S. — Personal AI",
  description: "A next-generation personal AI assistant.",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "J.A.R.V.I.S." }
};
export const viewport: Viewport = { themeColor: "#020812", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}