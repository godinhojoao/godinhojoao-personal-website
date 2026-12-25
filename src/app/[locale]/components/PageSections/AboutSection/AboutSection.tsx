import type { ReactNode } from "react";
import Image from "next/image";
import { Slider } from "../../Slider/Slider";
import Link from "next/link";
import { CERTIFICATIONS, EDUCATION, PERSON, SKILLS } from "@/lib/site";
import "./AboutSection.css";

type ListItem = { title: string; links: { text: ReactNode; url: string }[] };

type AboutSectionProps = {
  translations: {
    welcome: string;
    aboutMe: string;
    photoAltText: string;
    mySkills: string;
    education: string;
    certifications: string;
    computerScience: string;
    informaticsTechnician: string;
    xiiAcademicJourney: string;
    inProgress: string;
    completed: string;
    viewCertificate: string;
    readUfpelArticle: string;
  };
};

export const AboutSection = ({ translations }: AboutSectionProps) => {
  const images = SKILLS.map((skill) => ({ src: skill.icon, alt: skill.name, url: skill.url }));
  // Most relevant first: the degree, then the technical high school and the academic event
  // Store links read "Google Play: Alerta Animal" to screen readers; the visible label is just the store
  const appName = <span className="sr-only">: Alerta Animal</span>;
  const education: ListItem[] = [
    {
      title: `${translations.computerScience}. (${translations.inProgress})`,
      links: [{ text: EDUCATION.computerScience.name, url: EDUCATION.computerScience.url }],
    },
    {
      title: `${translations.informaticsTechnician}. (${translations.completed})`,
      links: [{ text: EDUCATION.informaticsTechnician.name, url: EDUCATION.informaticsTechnician.url }],
    },
    {
      title: `${translations.xiiAcademicJourney}.`,
      links: [
        { text: translations.viewCertificate, url: EDUCATION.academicJourneyCertificate },
        { text: <>Google Play{appName}</>, url: EDUCATION.alertaAnimal.googlePlay },
        { text: <>App Store{appName}</>, url: EDUCATION.alertaAnimal.appStore },
        { text: translations.readUfpelArticle, url: EDUCATION.alertaAnimal.article },
      ],
    },
  ];
  const certifications: ListItem[] = CERTIFICATIONS.map((certification) => ({
    title: certification.name,
    links: [{ text: translations.viewCertificate, url: certification.url }],
  }));
  const lists = [
    { label: translations.education, items: education },
    { label: translations.certifications, items: certifications },
  ];

  return (
    <section id="about" className="about">
      <div className="page-wrap">
        <div className="about-intro reveal">
          <div className="about-photo">
            <Image
              src={PERSON.photo.path}
              width={PERSON.photo.width}
              height={PERSON.photo.height}
              sizes="(max-width: 768px) 220px, 340px"
              alt={translations.photoAltText}
              loading="lazy"
            />
          </div>

          <div>
            <h2 className="section-title about-title">{translations.welcome}</h2>
            <p className="about-text">{translations.aboutMe}</p>
          </div>
        </div>

        <div className="about-details">
          {lists.map((list) => (
            <div key={list.label} className="reveal">
              <h3 className="about-label">{list.label}</h3>
              <ul className="education">
                {list.items.map((item) => (
                  <li key={item.title}>
                    <span className="education-title">{item.title}</span>
                    <span className="education-links">
                      {item.links.map((link) => (
                        <Link key={link.url} target="_blank" rel="noopener noreferrer" href={link.url}>
                          {link.text}
                        </Link>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="reveal">
            <h3 className="about-label">{translations.mySkills}</h3>
            <Slider images={images} />
          </div>
        </div>
      </div>
    </section>
  );
};
