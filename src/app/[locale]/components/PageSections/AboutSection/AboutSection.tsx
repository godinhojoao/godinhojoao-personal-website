import Image from "next/image";
import { Slider } from "../../Slider/Slider";
import Link from "next/link";
import { CERTIFICATIONS, EDUCATION, EMAIL_URL, PERSON, SKILLS } from "@/lib/site";

type AboutSectionProps = {
  translations: {
    welcome: string;
    aboutMe: string;
    photoAltText: string;
    servicesTitle: string;
    servicesIntro: string;
    services: { title: string; description: string }[];
    servicesCta: string;
    mySkills: string;
    education: string;
    computerScience: string;
    informaticsTechnician: string;
    xiiAcademicJourney: string;
    inProgress: string;
    completed: string;
    viewCertificate: string;
  };
};

const linkClassName = `
  mb-3 text-[#004fff] text-base md:text-lg h-full flex items-center underline pr-1
  cursor-pointer hover:text-[#0030cc] transition-all
`;

export const AboutSection = ({ translations }: AboutSectionProps) => {
  const images = SKILLS.map((skill) => ({ src: skill.icon, alt: skill.name, url: skill.url }));

  return (
    <section
      id="about"
      className="2xl:container 2xl:mx-auto lg:py-16 lg:px-20 md:py-12 md:px-6 py-9 px-6"
    >
      <div className="flex flex-col lg:flex-row justify-between items-center gap-8">
        <div className="w-1/2 h-1/2 lg:w-4/12">
          <Image
            src={PERSON.photo.path}
            width={PERSON.photo.width}
            height={PERSON.photo.height}
            sizes="(min-width: 1024px) 33vw, 50vw"
            className="w-full h-full clip-hexagon"
            alt={translations.photoAltText}
            loading="lazy"
          />
        </div>

        <div className="w-full lg:w-9/12 flex flex-col justify-center">
          <h2 className="text-3xl lg:text-4xl font-bold leading-9 text-gray-800 pb-4">
            <span className="text-[#004fff]">{translations.welcome}</span>
          </h2>
          <p className="font-normal text-md text-justify leading-6 text-gray-600">
            {translations.aboutMe}
          </p>
        </div>
      </div>

      <div className="mt-10">
        <h3 className="text-2xl lg:text-3xl font-bold text-gray-800">{translations.servicesTitle}</h3>
        <p className="mt-2 font-normal text-md leading-6 text-gray-600">{translations.servicesIntro}</p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {translations.services.map((service) => (
            <li
              key={service.title}
              className="rounded-xl border border-[#004fff]/20 bg-gradient-to-r from-white to-indigo-50 p-5 shadow-sm"
            >
              <h4 className="font-semibold text-[#004fff]">{service.title}</h4>
              <p className="mt-2 text-sm leading-6 text-gray-600">{service.description}</p>
            </li>
          ))}
        </ul>
        <a
          href={EMAIL_URL}
          className="mt-6 inline-block cursor-pointer rounded-lg bg-[#004fff] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:scale-105 hover:bg-[#033091]"
        >
          {translations.servicesCta}
        </a>
      </div>

      <h3 className="mt-6 mb-2 text-[#004fff] font-extrabold">
        {translations.education}
      </h3>
      <ul className="ml-6 mt-2 list-disc font-normal text-md text-justify leading-6 text-gray-600">
        <li>
          {translations.computerScience}. ({translations.inProgress})
          <Link
            target="_blank"
            rel="noopener noreferrer"
            href={EDUCATION.computerScience.url}
            className={linkClassName}
            style={{ width: "fit-content" }}
          >
            {EDUCATION.computerScience.name}
          </Link>
        </li>
        <li className="mb-2">
          {translations.informaticsTechnician}. ({translations.completed})
          <Link
            target="_blank"
            rel="noopener noreferrer"
            href={EDUCATION.informaticsTechnician.url}
            className={linkClassName}
            style={{ width: "fit-content" }}
          >
            {EDUCATION.informaticsTechnician.name}
          </Link>
        </li>
        <li className="mb-2">
          {translations.xiiAcademicJourney}.
          <Link
            target="_blank"
            rel="noopener noreferrer"
            href={EDUCATION.academicJourneyCertificate}
            className={linkClassName}
            style={{ width: "fit-content" }}
          >
            {translations.viewCertificate}
          </Link>
        </li>
        {CERTIFICATIONS.map((certification) => (
          <li key={certification.url} className="mb-2">
            {certification.name}
            <Link
              target="_blank"
              rel="noopener noreferrer"
              href={certification.url}
              className={linkClassName}
              style={{ width: "fit-content" }}
            >
              {translations.viewCertificate}
            </Link>
          </li>
        ))}
      </ul>

      <h3 className="mt-6 text-[#004fff] font-extrabold">
        {translations.mySkills}
      </h3>
      <Slider images={images} />
    </section>
  );
};
