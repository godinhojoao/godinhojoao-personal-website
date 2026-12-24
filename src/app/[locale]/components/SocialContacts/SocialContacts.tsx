import Image from "next/image";
import Link from "next/link";
import { EMAIL_URL, SOCIAL_PROFILES } from "@/lib/site";

type SocialContactsProps = {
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
    <ul className="mt-10 bg-[] py-1 px-2 border border-white rounded-full flex justify-around items-center mx-auto w-80 shadow-md group">
      {socialMediaLinks.map((link) => (
        <li key={link.icon} className="animate-scale drop-shadow-on-hover">
          {/* rel="me" tells crawlers these profiles belong to the owner of this site */}
          <Link href={link.url} target="_blank" rel={link.isProfile ? "me noopener noreferrer" : "noopener noreferrer"}>
            <Image
              src={`/icons/${link.icon}-${variant}-icon.svg`}
              height={30}
              width={30}
              className="w-[2rem] h-[2rem] sm:w-[2.4rem] sm:h-[2.4rem] transition-transform transform hover:scale-110"
              alt={link.alt}
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
