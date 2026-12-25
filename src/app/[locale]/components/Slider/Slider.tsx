import Image from "next/image";
import Link from "next/link";
import { ImageType } from "@/app/[locale]/types/Image";
import "./Slider.css";

type SliderProps = {
  images: ImageType[];
};

/**
 * Endless skills strip: the list is rendered twice and the track moves by exactly one copy (-50%).
 * The second copy is hidden from screen readers and the tab order, so every skill is announced once.
 */
export const Slider = ({ images }: SliderProps) => {
  const renderTiles = (isCopy: boolean) => (
    <ul className="marquee-group" aria-hidden={isCopy || undefined}>
      {images.map((image) => (
        <li key={image.url}>
          <Link
            href={image.url}
            target="_blank"
            rel="noopener noreferrer"
            className="skill"
            tabIndex={isCopy ? -1 : undefined}
          >
            <Image src={image.src} height={50} width={72} alt={isCopy ? "" : image.alt} loading="lazy" />
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="marquee">
      <div className="marquee-track">
        {renderTiles(false)}
        {renderTiles(true)}
      </div>
    </div>
  );
};
