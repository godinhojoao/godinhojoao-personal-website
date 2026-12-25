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
      <p>
        &copy; {currentYear} {translations.allRightsReserved} | {translations.developedBy}
        João Godinho
      </p>
    </footer>
  );
};
