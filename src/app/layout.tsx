import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppStoreProvider } from "@/lib/store";
import { PwaProvider } from "@/components/PwaManager";
import { AppShell } from "@/components/AppShell";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "AllFit — Program Diet & Mental Health",
    template: "%s | AllFit",
  },
  description:
    "Pendamping harian program diet, nutrisi, hidrasi, dan kesehatan mental dengan tampilan modern ala klinik digital.",
  applicationName: "AllFit",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "AllFit",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icons/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#14a3bd",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <AppStoreProvider>
          <PwaProvider>
            <AppShell>{children}</AppShell>
          </PwaProvider>
        </AppStoreProvider>
      </body>
    </html>
  );
}
