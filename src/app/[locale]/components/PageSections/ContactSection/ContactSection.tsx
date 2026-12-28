import Image from "next/image";
import { logo } from "@/lib/logo";
import { SocialContacts } from "../../SocialContacts/SocialContacts";
import { ContactsVignette } from "../../Pampa/Pampa";
import "./ContactSection.css";

type ContactSectionProps = {
  translations: {
    infos: string;
    contactMe: string;
  };
};

export function ContactSection({ translations }: ContactSectionProps) {
  return (
    <section id="contacts" className="contacts">
      <div className="page-wrap reveal">
        <Image className="contacts-logo" src={logo} alt="" width={64} height={64} />
        <h2 className="section-title contacts-title">{translations.infos}</h2>
        <p className="contacts-text">{translations.contactMe}</p>

        <SocialContacts useDarkIcons={true} />
        <ContactsVignette />
      </div>
    </section>
  );
}
