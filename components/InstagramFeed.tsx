import { ArrowUpRight, Instagram } from "lucide-react";
import { getInstagramPosts } from "@/lib/instagram";
import { SITE } from "@/lib/site";

export default async function InstagramFeed({ limit = 6 }: { limit?: number }) {
  const posts = await getInstagramPosts(limit);
  if (posts.length === 0) return null;

  return (
    <section className="border-t border-border bg-cream py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand">
              Instagram
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Fresh from the chair
            </h2>
          </div>
          <a
            href={SITE.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
          >
            <Instagram className="h-4 w-4" />
            @thesalonsisters.ng
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5">
          {posts.map((post) => (
            <a
              key={post.id}
              href={post.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-square overflow-hidden rounded-2xl border border-border bg-cream-alt"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.imageUrl}
                alt={post.caption || "The Salon Sisters NG on Instagram"}
                loading="lazy"
                className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-end bg-brand-deep/0 p-3 transition-colors group-hover:bg-brand-deep/55">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-brand opacity-0 transition-opacity group-hover:opacity-100">
                  View post
                  <ArrowUpRight className="h-3 w-3" />
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
