import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { AppProviders } from "@/components/providers/app-providers";
import { DEFAULT_LOCALE, LOCALE_COOKIE, LOCALE_META, isLocale } from "@/lib/i18n";

export const metadata: Metadata = {
  metadataBase: new URL("https://taskflow.app"),
  title: {
    default: "TaskFlow — Plan Smarter. Work Better. Achieve More.",
    template: "%s · TaskFlow",
  },
  description:
    "TaskFlow is the beautifully calm workspace where ambitious teams plan work, protect focus time and turn progress into clarity.",
  keywords: ["task management", "productivity", "kanban", "project management", "SaaS"],
  authors: [{ name: "TaskFlow Labs" }],
  openGraph: {
    title: "TaskFlow — Plan Smarter. Work Better. Achieve More.",
    description:
      "A premium, calm productivity platform with kanban, calendar, analytics and bilingual RTL support.",
    type: "website",
    siteName: "TaskFlow",
  },
  twitter: { card: "summary_large_image", title: "TaskFlow" },
  icons: {
    icon: [
      {
        url:
          "data:image/svg+xml," +
          encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8B7BFF"/><stop offset=".5" stop-color="#635BFF"/><stop offset="1" stop-color="#2FC8DC"/></linearGradient></defs><rect width="32" height="32" rx="9" fill="url(#g)"/><path d="M8 11.6 16 7.4l8 4.2-8 4.2-8-4.2Z" fill="#fff"/><path d="M10.4 16v3.4c0 .5.27.97.72 1.23L16 23.4l4.88-2.77c.45-.26.72-.73.72-1.23V16L16 18.9 10.4 16Z" fill="#fff" opacity=".62"/></svg>`,
          ),
        type: "image/svg+xml",
      },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#101225" },
    { media: "(prefers-color-scheme: light)", color: "#F4F5FA" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const store = await cookies();
  const cookieLocale = store.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(cookieLocale) ? cookieLocale : DEFAULT_LOCALE;
  const themeCookie = store.get("tf_theme")?.value;
  const isDark = themeCookie !== "light";
  const initialTheme: "light" | "dark" = isDark ? "dark" : "light";

  return (
    <html
      lang={locale}
      dir={LOCALE_META[locale].dir}
      className={isDark ? "dark" : ""}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300..800&family=Vazirmatn:wght@300..800&display=swap"
        />
      </head>
      <body className="font-sans antialiased">
        <AppProviders locale={locale} theme={initialTheme}>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
