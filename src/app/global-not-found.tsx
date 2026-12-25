import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { logo } from "@/lib/logo";
import "./global-not-found.css";

// 404 page for every unknown URL (/anything, /en2, /en/anything). The root layout lives in [locale], so this
// file renders its own <html> (needs `experimental.globalNotFound` in next.config.js). English only, with a plain "Home"
// button that Portuguese speakers read too (the pt menu says "Home"); owner's choice, 2026-12-25. "/" sends the visitor
// on to /en or /pt by browser language. Next adds `noindex` by itself.
export const metadata: Metadata = {
  title: "404 · Page not found | João Godinho",
};

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="nf">
        <main className="nf-main">
          <Image className="nf-logo" src={logo} alt="João Godinho" width={220} height={220} priority />
          <div className="nf-text">
            <p className="nf-code">404</p>
            <h1 className="nf-title">Page not found</h1>
            <div className="nf-rule" aria-hidden="true" />
            {/* No background download of the home page; it loads when clicked */}
            <Link href="/" prefetch={false} className="nf-btn">
              Home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
