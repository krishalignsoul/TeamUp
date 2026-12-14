import BlogCard from "@/components/LandingPanel/Section/Blog/BlogCard";
import type { BlogPost } from "@/constants/data/LandingPanel/landing.types";

interface BlogListProps {
  posts: BlogPost[];
}

export default function BlogList({ posts }: BlogListProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {posts.map((post) => (
        <BlogCard key={post.id} post={post} />
      ))}
    </div>
  );
}
