import { Blobs } from "../../Blobs/Blobs";
import { LanguageSwitcher } from "../../LanguageSwitcher/LanguageSwitcher";
import { SocialContacts } from "../../SocialContacts/SocialContacts";
import { fillYears } from "@/lib/site";
import "./HomeSection.css";

type HomeSectionProps = {
  translations: {
    hello: string;
    softwareDeveloper: string;
    yearsDeveloping: string;
  };
};

export const HomeSection = ({ translations }: HomeSectionProps) => {
  const experienceDeveloping = fillYears(translations.yearsDeveloping);
  return (
    <section id="home" className="hero">
      <Blobs blobs={["hero-blob-1", "hero-blob-2"]} />

      <div className="page-wrap">
        <div className="hero-content enter">
          {/* The page's only <h1>: name + role, the main thing search engines should associate with it. */}
          <h1>
            {translations.hello}{" "}
            <span className="hero-name">João Godinho</span>,{" "}
            {translations.softwareDeveloper}.
          </h1>

          <p>{experienceDeveloping}</p>

          <SocialContacts />

          <LanguageSwitcher
            locale={
              translations.softwareDeveloper.includes("Desenvolvedor")
                ? "pt"
                : "en"
            }
          />
        </div>
      </div>
    </section>
  );
};
