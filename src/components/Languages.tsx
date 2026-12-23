"use client";

import { localeNames, locales } from "@/i18n/config";
import { useI18n } from "@/i18n/provider";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** Swaps the locale segment of the current path, keeping the reader on the same page. */
function swapLocale(pathname: string, locale: string) {
  const segments = pathname.split("/");
  // segments[0] is the empty string before the leading slash.
  segments[1] = locale;
  return segments.join("/");
}

export default function Languages() {
  const { lang, t } = useI18n();
  const pathname = usePathname();
  return (
    <div className="langs" role="group" aria-label={t.header.switchLanguage}>
      {locales.map((locale) => (
        <Link
          key={locale}
          href={swapLocale(pathname, locale)}
          hrefLang={locale}
          aria-current={locale === lang ? "true" : undefined}
        >
          <span className="link">{localeNames[locale]}</span>
        </Link>
      ))}
    </div>
  );
}
