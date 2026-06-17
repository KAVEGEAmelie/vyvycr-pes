import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "La P'tite Crêperie",
    template: "%s · La P'tite Crêperie",
  },
  description: "Crêpes et gaufres artisanales livrées à Lomé.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "La P'tite Crêperie",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#FBF5ED",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen flex flex-col">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <div className="flex-1 max-w-md mx-auto w-full bg-cream-100">
            {children}
          </div>
          <Toaster
            position="top-center"
            theme="light"
            toastOptions={{
              style: {
                background: "#FFFAF2",
                color: "#3A2418",
                border: "0.5px solid #E8DCC9",
              },
            }}
          />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
