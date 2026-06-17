import { getRequestConfig } from "next-intl/server";
import { cookies, headers } from "next/headers";

export const locales = ["fr", "en"] as const;
export const defaultLocale = "fr" as const;
export type AppLocale = (typeof locales)[number];

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const headerStore = await headers();

  const cookieLocale = cookieStore.get("NEXT_LOCALE")?.value as AppLocale | undefined;
  const acceptLang = headerStore.get("accept-language") || "";
  const browserLocale = acceptLang.toLowerCase().startsWith("en") ? "en" : "fr";

  const locale: AppLocale =
    cookieLocale && locales.includes(cookieLocale)
      ? cookieLocale
      : (browserLocale as AppLocale);

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
