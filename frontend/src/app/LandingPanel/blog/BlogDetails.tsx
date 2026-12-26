import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import type { BlogPost } from "@/content/LandingPanel/landing.types";
import { blogContent } from "@/content/LandingPanel/Blog/blogs";

interface BlogDetailsProps {
  post: BlogPost;
}

export default function BlogDetails({ post }: BlogDetailsProps) {
  return (
    <article className="mx-auto max-w-6xl px-5 pb-24 pt-12 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          href={ROUTES.blog}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#16a34a] transition-colors hover:text-[#15803d]"
        >
          {blogContent.back}
        </Link>
      </div>

      <header className="space-y-4">
        <span className="inline-block rounded-full bg-[#e8f8ee] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#15803d]">
          {post.category}
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-[#0f1a14] sm:text-4xl lg:text-5xl">
          {post.title}
        </h1>
        <div className="flex flex-wrap items-center gap-3 text-sm text-[#6b8576]">
          <span className="font-semibold text-[#0f1a14]">{post.author}</span>
          <span aria-hidden="true">&bull;</span>
          <span>{post.publishedAt}</span>
          <span aria-hidden="true">&bull;</span>
          <span>{post.readTime}</span>
        </div>
      </header>

      <div className="relative mt-8 aspect-video w-full overflow-hidden rounded-[24px] border border-[#e3e8e4] bg-[#0b1f14]">
        <Image
          src={post.coverImage}
          alt={post.title}
          fill
          sizes="(max-width: 896px) 100vw, 896px"
          priority
          className="object-cover"
        />
      </div>

      <div className="mt-10 space-y-6 rounded-[24px] border border-[#e3e8e4] bg-white p-6 text-base leading-relaxed text-[#4b6355] sm:p-10 sm:text-lg">
        {post.content.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      <div className="mt-10">
        <Link
          href={ROUTES.blog}
          className="inline-flex items-center gap-2 rounded-[14px] border border-[#d5ddd7] bg-white px-5 py-2.5 text-sm font-semibold text-[#0f1a14] transition-colors hover:border-[#16a34a] hover:text-[#16a34a]"
        >
          {blogContent.back}
        </Link>
      </div>
    </article>
  );
}
