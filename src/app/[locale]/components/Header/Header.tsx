"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { logo } from "@/lib/logo";
import "./Header.css";

type HeaderProps = {
  translations: {
    home: string;
    about: string;
    experiences: string;
    contacts: string;
    blog: string;
  };
  locale: string;
};

export const Header = ({ translations, locale }: HeaderProps) => {
  const [activeLink, setActiveLink] = useState(`/home`);
  const navLinks = [
    { path: "home", label: translations.home },
    { path: "about", label: translations.about },
    { path: "experiences", label: translations.experiences },
    { path: "contacts", label: translations.contacts },
    { path: "blog", label: translations.blog },
  ];

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      const aboutOffset = document.getElementById("about")?.offsetTop;
      const experiencesOffset =
        document.getElementById("experiences")?.offsetTop;
      const contactOffset = document.getElementById("contacts")?.offsetTop;
      const blogOffset = document.getElementById("blog")?.offsetTop;

      if (aboutOffset && scrollPosition < aboutOffset - 60) {
        return setActiveLink("/home");
      } else if (experiencesOffset && scrollPosition < experiencesOffset - 60) {
        return setActiveLink("/about");
      } else if (contactOffset && scrollPosition < contactOffset - 60) {
        return setActiveLink("/experiences");
      } else if (blogOffset && scrollPosition < blogOffset - 60) {
        return setActiveLink("/contacts");
      } else {
        return setActiveLink("/blog");
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <header className="site-header">
      {/* The logo in the top-left corner, back to the top. Wide screens only (Header.css), where it can't cover the content */}
      <Link
        href={`/${locale}/#home`}
        prefetch={false}
        className="corner-logo"
        aria-label="João Godinho"
        onClick={() => setActiveLink("/home")}
      >
        <Image src={logo} alt="" width={44} height={44} loading="eager" />
      </Link>
      <nav className="glass-nav">
        <ul>
          {navLinks.map((link) => {
            const isActive = activeLink === `/${link.path}`;
            return (
              <li key={link.path}>
                {/* In-page anchors: prefetching would download this same page again (~90 KB) for nothing */}
                <Link
                  href={`/${locale}/#${link.path}`}
                  prefetch={false}
                  className={isActive ? "bg-[#1244b1]" : undefined}
                  aria-current={isActive ? "location" : undefined}
                  onClick={() => setActiveLink(`/${link.path}`)}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
};
