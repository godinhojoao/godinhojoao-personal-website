import { Card } from "../../Card/Card";
import { BlogPost } from "@/app/[locale]/types/BlogPost";
import { Blobs } from "../../Blobs/Blobs";
import { BlogHorizon, HillEdge, StarField } from "../../Pampa/Pampa";
import "./BlogSection.css";

interface BlogSectionProps {
  blogPosts: BlogPost[];
  translations: any;
}

// Every post is rendered (no "See more"); each card fades in as it scrolls into view (.reveal, see RevealOnScroll).
const BlogSection = ({ blogPosts, translations }: BlogSectionProps) => (
  <section id="blog" className="blog">
    <HillEdge variant="blog" />
    <Blobs blobs={["blog-blob-1"]} />
    <StarField />

    <div className="page-wrap">
      <h2 className="section-title blog-title reveal">Blog</h2>
      <div className="posts">
        {blogPosts.map((post, index) => (
          <Card key={index} blogPost={post} translations={translations} />
        ))}
      </div>
    </div>

    {/* The night ends on the footer's light hill */}
    <BlogHorizon />
  </section>
);

export default BlogSection;
