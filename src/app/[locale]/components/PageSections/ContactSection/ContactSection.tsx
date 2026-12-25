import { SocialContacts } from "../../SocialContacts/SocialContacts";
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
        <h2 className="section-title contacts-title">{translations.infos}</h2>
        <p className="contacts-text">{translations.contactMe}</p>

        <SocialContacts useDarkIcons={true} />
      </div>
    </section>
  );
}
