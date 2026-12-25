import { Card } from "../../Card/Card";
import { BlogPost } from "@/app/[locale]/types/BlogPost";
import { Blobs } from "../../Blobs/Blobs";
import "./BlogSection.css";

interface BlogSectionProps {
  blogPosts: BlogPost[];
  translations: any;
}

// Every post is rendered (no "See more"); each card fades in as it scrolls into view (.reveal, see RevealOnScroll).
const BlogSection = ({ blogPosts, translations }: BlogSectionProps) => (
  <section id="blog" className="blog">
    <Blobs blobs={["blog-blob-1"]} />

    <div className="page-wrap">
      <h2 className="section-title blog-title reveal">Blog</h2>
      <div className="posts">
        {blogPosts.map((post, index) => (
          <Card key={index} blogPost={post} translations={translations} />
        ))}
      </div>
    </div>
  </section>
);

export default BlogSection;
