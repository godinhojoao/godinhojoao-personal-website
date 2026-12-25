import Link from "next/link";
import { ExperienceTimelineItem } from "../../types/ExperienceTimelineItem";
import "./TimelineItem.css";

/** Groups the paragraphs: text stays a paragraph, consecutive "- ..." lines become one bullet list. */
function toBlocks(paragraphs: string[]) {
  const blocks: (string | string[])[] = [];
  for (const paragraph of paragraphs) {
    if (!paragraph.startsWith("-")) {
      blocks.push(paragraph);
      continue;
    }
    const bullet = paragraph.replace(/^-\s*/, "");
    const last = blocks.at(-1);
    if (Array.isArray(last)) last.push(bullet);
    else blocks.push([bullet]);
  }
  return blocks;
}

export const TimelineItem = ({
  date,
  locationAndJobType,
  title,
  titleHref,
  companyName,
  paragraphs,
  order,
}: ExperienceTimelineItem) => {
  const side = order === "left-timeline" ? "left" : "right";

  return (
    // Always left-aligned, on both sides: right-aligned bullet text is hard to read and the company link can't follow it
    <article className={`role role-${side} reveal lift text-left`}>
      <p className="role-date">{date}</p>
      <h3 className="role-title">{title}</h3>
      <p className="role-location">{locationAndJobType}</p>
      <Link target="_blank" rel="noopener noreferrer" href={titleHref} className="role-company">
        {companyName}
      </Link>

      {toBlocks(paragraphs).map((block, index) =>
        Array.isArray(block) ? (
          <ul key={index} className="role-bullets">
            {block.map((bullet, bulletIndex) => (
              <li key={bulletIndex}>{bullet}</li>
            ))}
          </ul>
        ) : (
          <p key={index} className="role-text">
            {block}
          </p>
        ),
      )}
    </article>
  );
};
