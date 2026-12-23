import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import type { BlogPost } from "@/content/LandingPanel/landing.types";
import { blogContent } from "@/content/LandingPanel/Blog/blogs";

interface BlogCardProps {
  post: BlogPost;
}

export default function BlogCard({ post }: BlogCardProps) {
  return (
    <article className="liquid-glass group flex flex-col overflow-hidden rounded-[24px] transition-all duration-200 hover:-translate-y-1">
      <div className="relative aspect-video w-full overflow-hidden bg-[#0b1f14]">
        <Image
          src={post.coverImage}
          alt={post.title}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#15803d]">
          {post.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#6b8576]">
            <span>{post.publishedAt}</span>
            <span aria-hidden="true">&bull;</span>
            <span>{post.readTime}</span>
          </div>
          <h2 className="mt-2 text-[20px] font-bold leading-snug text-[#0f1a14]">
            {post.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#4b6355]">
            {post.shortDescription}
          </p>
        </div>

        <div className="mt-6 border-t border-[#e3e8e4] pt-4">
          <Link
            href={ROUTES.blogDetails(post.slug)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#16a34a] transition-colors hover:text-[#15803d]"
          >
            {blogContent.readMore}
          </Link>
        </div>
      </div>
    </article>
  );
}
