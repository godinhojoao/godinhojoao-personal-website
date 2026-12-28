import { ExperienceTimelineItem } from "../../../types/ExperienceTimelineItem";
import { Blobs } from "../../Blobs/Blobs";
import { HillEdge, StarField } from "../../Pampa/Pampa";
import { TimelineItem } from "../../TimelineItem/TimelineItem";
import "./ExperiencesSection.css";

type ExperiencesSectionProps = {
  translations: {
    title: string;
    timelineData: ExperienceTimelineItem[];
  };
};

export const ExperiencesSection = ({
  translations,
}: ExperiencesSectionProps) => {
  return (
    <section id="experiences" className="experiences">
      <HillEdge variant="experiences" />
      <Blobs blobs={["experiences-blob-1", "experiences-blob-2"]} />
      <StarField />

      <div className="page-wrap">
        <h2 className="section-title experiences-title reveal">{translations.title}</h2>
        {/* Every card is fully expanded: this is what visitors come to read, so nothing hides behind a click */}
        <div className="timeline">
          {translations.timelineData.map((item) => (
            <TimelineItem key={item.id} {...item} />
          ))}
        </div>
      </div>
    </section>
  );
};
