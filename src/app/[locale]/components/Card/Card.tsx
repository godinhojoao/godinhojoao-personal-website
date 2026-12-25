import { BlogPost } from "@/app/[locale]/types/BlogPost";
import Image from "next/image";
import Link from "next/link";
import "./Card.css";

type CardProps = {
  blogPost: BlogPost;
  translations: {
    readMore: string;
  };
};

export function Card({ blogPost, translations }: CardProps) {
  return (
    <article className="post lift reveal">
      <div className="post-cover">
        <Image
          src={blogPost.cover_image}
          alt={blogPost.title}
          width={1000}
          height={420}
          sizes="(max-width: 640px) 100vw, (max-width: 1200px) 50vw, 562px"
          loading="lazy"
        />
      </div>
      <div className="post-body">
        <p className="post-tags">{blogPost.tags}</p>
        <h3 className="post-title">{blogPost.title}</h3>
        <p className="post-description">{blogPost.description}</p>
        <Link target="_blank" rel="noopener noreferrer" href={blogPost.url} className="btn post-link">
          {translations.readMore}
          {/* Screen readers and crawlers get a descriptive link ("Read more: <title>"), not a bare "Read more". */}
          <span className="sr-only">: {blogPost.title}</span>
        </Link>
      </div>
    </article>
  );
}
