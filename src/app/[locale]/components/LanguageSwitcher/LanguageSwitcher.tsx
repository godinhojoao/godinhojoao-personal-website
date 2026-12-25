import Image from "next/image";
import Link from "next/link";
import "./LanguageSwitcher.css";

type LanguageSwitcherProps = {
  locale: "en" | "pt";
};

const LANGUAGES = [
  { locale: "en", label: "en-US", href: "/en", flag: "/images/en.png" },
  { locale: "pt", label: "pt-BR", href: "/pt", flag: "/images/pt.png" },
] as const;

export const LanguageSwitcher = ({ locale }: LanguageSwitcherProps) => {
  return (
    <div className="lang-switch">
      {LANGUAGES.map((language) => {
        const isCurrent = language.locale === locale;
        return (
          <Link
            key={language.locale}
            href={language.href}
            // No background download of the other language (~90 KB) on every visit; it loads when clicked
            prefetch={false}
            hrefLang={language.label}
            className={isCurrent ? "is-current" : undefined}
            aria-current={isCurrent ? "page" : undefined}
          >
            {/* Decorative: the label next to it already names the language */}
            <Image src={language.flag} width={36} height={36} alt="" />
            {language.label}
          </Link>
        );
      })}
    </div>
  );
};
