import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import "./global-not-found.css";

// 404 page for every unknown URL (/anything, /en2, /en/anything). The root layout lives in [locale], so this
// file renders its own <html> (needs `experimental.globalNotFound` in next.config.js). The URL may not say which
// language the visitor speaks, so the page is bilingual and offers both homes. Next adds `noindex` by itself.
export const metadata: Metadata = {
  title: "404 · Page not found | João Godinho",
};

const HOMES = [
  { href: "/en", hrefLang: "en-US", lang: "en", label: "Back to home", flag: "/images/en.png" },
  { href: "/pt", hrefLang: "pt-BR", lang: "pt-BR", label: "Voltar ao início", flag: "/images/pt.png" },
] as const;

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="nf">
        <div className="nf-blobs" aria-hidden="true">
          <span className="nf-blob nf-blob-1" />
          <span className="nf-blob nf-blob-2" />
        </div>
        <main className="nf-main">
          <p className="nf-code" aria-hidden="true">
            404
          </p>
          <h1 className="nf-title">Page not found</h1>
          <p className="nf-title-pt" lang="pt-BR">
            Página não encontrada
          </p>
          <div className="nf-actions">
            {HOMES.map((home) => (
              // No background download of the home pages; they load when clicked
              <Link key={home.href} href={home.href} hrefLang={home.hrefLang} lang={home.lang} prefetch={false} className="nf-btn">
                <Image src={home.flag} width={24} height={24} alt="" />
                {home.label}
              </Link>
            ))}
          </div>
        </main>
      </body>
    </html>
  );
}
