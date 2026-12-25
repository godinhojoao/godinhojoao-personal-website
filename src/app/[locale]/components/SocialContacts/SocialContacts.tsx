import Image from "next/image";
import Link from "next/link";
import { EMAIL_URL, SOCIAL_PROFILES } from "@/lib/site";
import "./SocialContacts.css";

type SocialContactsProps = {
  /** Dark icons on a white pill (light sections); light icons on an outlined pill (navy hero) otherwise. */
  useDarkIcons?: boolean;
};

export function SocialContacts({ useDarkIcons }: SocialContactsProps) {
  const variant = useDarkIcons ? "dark" : "light";
  const socialMediaLinks = [
    { url: SOCIAL_PROFILES.github, icon: "github", alt: "GitHub", isProfile: true },
    { url: SOCIAL_PROFILES.linkedin, icon: "linkedin", alt: "LinkedIn", isProfile: true },
    { url: SOCIAL_PROFILES.devto, icon: "devto", alt: "DevTo", isProfile: true },
    { url: EMAIL_URL, icon: "email", alt: "Email", isProfile: false },
  ];

  return (
    <ul className={`socials socials-${variant}`}>
      {socialMediaLinks.map((link) => (
        <li key={link.icon}>
          {/* rel="me" tells crawlers these profiles belong to the owner of this site */}
          <Link href={link.url} target="_blank" rel={link.isProfile ? "me noopener noreferrer" : "noopener noreferrer"}>
            <Image src={`/icons/${link.icon}-${variant}-icon.svg`} height={32} width={32} alt={link.alt} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
