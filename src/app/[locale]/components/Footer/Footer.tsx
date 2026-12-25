import Image from "next/image";
import { logo } from "@/lib/logo";
import "./Footer.css";

type FooterProps = {
  translations: {
    allRightsReserved: string;
    developedBy: string;
  };
};

export const Footer = ({ translations }: FooterProps) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <Image className="footer-logo" src={logo} alt="" width={28} height={28} />
      <p>
        &copy; {currentYear} {translations.allRightsReserved} | {translations.developedBy}
        João Godinho
      </p>
    </footer>
  );
};
