import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/site";
import DOMPurify from "isomorphic-dompurify";
import Navbar from "@/components/Navbar";
import PageTransition from "@/components/PageTransition";
import AnimatedSection from "@/components/AnimatedSection";
import FooterSection from "@/components/sections/FooterSection";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const item = await prisma.news.findUnique({ where: { id } });
  if (!item) return { title: "News Not Found" };
  const url = `${getSiteUrl()}/news/${item.id}`;
  return {
    title: `${item.title}`,
    description: `${item.author} • ${new Date(item.date).toLocaleDateString()}`,
    alternates: { canonical: url },
    openGraph: {
      title: item.title,
      description: `By ${item.author}`,
      url,
      images: [{ url: `${getSiteUrl()}${item.featuredImage}`, width: 1200, height: 630 }],
    },
  };
}

export default async function NewsDetailPage({ params }: Params) {
  const { id } = await params;
  const item = await prisma.news.findUnique({ where: { id } });
  if (!item) return notFound();

  const sanitized = DOMPurify.sanitize(item.contentHtml);
  const related = await prisma.news.findMany({
    where: { id: { not: item.id } },
    take: 3,
    orderBy: { date: "desc" },
  });

  const shareUrl = `${getSiteUrl()}/news/${item.id}`;

  // Sidebar data
  const latest = await prisma.news.findMany({ where: { id: { not: item.id } }, take: 4, orderBy: { date: "desc" } });
  const upcomingEvents = await prisma.event.findMany({ where: { status: "upcoming" }, take: 1, orderBy: { date: "asc" } });

  // Prev/Next
  const all = await prisma.news.findMany({ orderBy: { date: "desc" } });
  const idx = all.findIndex((n) => n.id === item.id);
  const prev = idx >= 0 && idx + 1 < all.length ? all[idx + 1] : null;
  const next = idx > 0 ? all[idx - 1] : null;

  const plainText = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const excerpt = plainText(item.contentHtml).slice(0, 160);

  return (
    <PageTransition>
      <main className="min-h-screen">
        <Navbar />

        {/* Hero Section */}
        <div className="relative w-full">
          <div className="relative h-[300px] sm:h-[420px] lg:h-[520px]">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${item.featuredImage})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/50 to-black/70" />
            <div className="relative z-10 h-full flex items-end">
              <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-8">
                <h1 className="text-white font-rem font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight">
                  {item.title}
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <span className="text-blue-100">{new Date(item.date).toLocaleDateString()}</span>
                  <span className="text-blue-100">•</span>
                  <span className="text-blue-100">By {item.author}</span>
                  {item.categories?.length ? (
                    <span className="text-blue-100">•</span>
                  ) : null}
                  {item.categories?.map((c) => (
                    <a key={c} href={`/news?category=${encodeURIComponent(c)}`} className="text-white/90 text-sm bg-[#1F2A6B] hover:bg-[#172157] px-2.5 py-1 rounded-full">
                      {c}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content with Sidebar */}
        <div className="bg-white">
          <AnimatedSection>
            <section className="px-4 sm:px-6 lg:px-8 py-12">
              <div className="max-w-6xl mx-auto grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
                {/* Article */}
                <div className="mx-auto w-full max-w-[960px]">
                  {/* Subheadline / quote */}
                  {excerpt && (
                    <p className="italic text-[#0F0F0F]/80 bg-[#F6F6F6] rounded-lg px-4 py-3 mb-6">
                      {excerpt}
                    </p>
                  )}
                  {/* Body */}
                  <article className="prose prose-headings:text-[#0F0F0F] prose-p:text-[#0F0F0F] prose-strong:text-[#0F0F0F] max-w-none leading-relaxed" dangerouslySetInnerHTML={{ __html: sanitized }} />

                  {/* Highlight block */}
                  <div className="mt-8 rounded-xl bg-[#F6F6F6] p-5">
                    <p className="text-[#0F0F0F] font-semibold">
                      “Over 500 athletes from 20 countries competed at the WAF World Championship.”
                    </p>
                  </div>

                  {/* Bottom: Tags, Share, Author, Prev/Next */}
                  <div className="mt-10 space-y-8">
                    {/* Tags */}
                    {item.categories?.length ? (
                      <div>
                        <h3 className="text-sm font-semibold text-[#6B6B6B] mb-2">Tags</h3>
                        <div className="flex flex-wrap gap-2">
                          {item.categories.map((c) => (
                            <a key={c} href={`/news?category=${encodeURIComponent(c)}`} className="inline-flex items-center bg-[#F7F8FB] text-[#0F0F0F] px-3 py-1.5 rounded-full border border-gray-200 hover:bg-white">
                              #{c}
                            </a>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {/* Share buttons */}
                    <div className="flex flex-wrap items-center gap-3">
                      <a aria-label="Share on X" className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#1F2A6B] text-white hover:shadow" href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(item.title)}`} target="_blank">✕</a>
                      <a aria-label="Share on Facebook" className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#1F2A6B] text-white hover:shadow" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} target="_blank">f</a>
                      <a aria-label="Share on LinkedIn" className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#1F2A6B] text-white hover:shadow" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`} target="_blank">in</a>
                    </div>

                    {/* Author box */}
                    <div className="flex items-center gap-4 bg-[#F7F8FB] border border-gray-200 rounded-xl p-4">
                      <div className="relative w-14 h-14 overflow-hidden rounded-full">
                        <Image src="/assets/portrait1.png" alt={item.author} fill className="object-cover" />
                      </div>
                      <div>
                        <p className="font-semibold text-[#0F0F0F]">{item.author}</p>
                        <p className="text-sm text-[#6B6B6B]">Media & Communications – World Arm Lifting Federation</p>
                      </div>
                    </div>

                    {/* Prev / Next */}
                    <div className="flex items-center justify-between">
                      <div>
                        {prev ? (
                          <a href={`/news/${prev.id}`} className="group inline-flex items-center gap-2 text-[#1F2A6B] hover:underline">
                            ← Previous News
                            <span className="hidden sm:inline text-sm text-[#6B6B6B] group-hover:text-[#1F2A6B]">{prev.title}</span>
                          </a>
                        ) : <span className="text-[#6B6B6B]">No previous</span>}
                      </div>
                      <div>
                        {next ? (
                          <a href={`/news/${next.id}`} className="group inline-flex items-center gap-2 text-[#1F2A6B] hover:underline">
                            Next News →
                            <span className="hidden sm:inline text-sm text-[#6B6B6B] group-hover:text-[#1F2A6B]">{next.title}</span>
                          </a>
                        ) : <span className="text-[#6B6B6B]">No next</span>}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sidebar */}
                <aside className="hidden lg:block">
                  <div className="space-y-8">
                    {/* Latest News */}
                    <div>
                      <h3 className="text-lg font-bold text-[#0F0F0F]">Latest News</h3>
                      <ul className="mt-3 space-y-3">
                        {latest.map((n) => (
                          <li key={n.id} className="flex items-center gap-3">
                            <div className="relative w-16 h-12 rounded overflow-hidden">
                              <Image src={n.featuredImage} alt={n.title} fill className="object-cover" />
                            </div>
                            <div>
                              <a href={`/news/${n.id}`} className="text-sm font-medium hover:underline text-[#0F0F0F]">{n.title}</a>
                              <p className="text-xs text-[#6B6B6B]">{new Date(n.date).toLocaleDateString()}</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Upcoming Event */}
                    {upcomingEvents[0] && (
                      <div className="rounded-xl border border-gray-200 p-4 bg-white">
                        <h3 className="text-lg font-bold text-[#0F0F0F] mb-2">Upcoming Event</h3>
                        <p className="font-medium">{upcomingEvents[0].title}</p>
                        <p className="text-sm text-[#6B6B6B]">{new Date(upcomingEvents[0].date).toLocaleDateString()}</p>
                        <a href={`/events/${upcomingEvents[0].id}`} className="mt-3 inline-block bg-[#DA251C] text-white px-4 py-2 rounded hover:shadow">See Details</a>
                      </div>
                    )}

                    {/* Follow Us */}
                    <div>
                      <h3 className="text-lg font-bold text-[#0F0F0F]">Follow Us</h3>
                      <div className="mt-2 flex gap-3">
                        <a href="https://facebook.com" target="_blank" className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#1F2A6B] text-white">f</a>
                        <a href="https://instagram.com" target="_blank" className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#DA251C] text-white">◎</a>
                      </div>
                    </div>
                  </div>
                </aside>
              </div>
            </section>
          </AnimatedSection>

          <AnimatedSection>
            <section className="px-4 sm:px-6 lg:px-8 pb-16">
              <div className="max-w-7xl mx-auto">
                <h2 className="text-2xl font-bold mb-4">More From WAF News</h2>
                <div className="overflow-x-auto">
                  <ul className="grid grid-flow-col auto-cols-[minmax(240px,1fr)] gap-4">
                    {related.map((n) => (
                      <li key={n.id} className="border border-gray-200 rounded-xl bg-white overflow-hidden min-w-[260px]">
                        <div className="relative w-full h-32">
                          <Image src={n.featuredImage} alt={n.title} fill className="object-cover" />
                        </div>
                        <div className="p-4">
                          <a href={`/news/${n.id}`} className="font-semibold hover:underline text-[#0F0F0F]">
                            {n.title}
                          </a>
                          <p className="text-xs text-[#6B6B6B]">{new Date(n.date).toLocaleDateString()}</p>
                          <p className="mt-2 text-sm text-[#6B6B6B]">{plainText(n.contentHtml).slice(0, 90)}…</p>
                          <a href={`/news/${n.id}`} className="mt-3 inline-block text-[#1F2A6B] font-semibold hover:underline">Read More →</a>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          </AnimatedSection>
          <FooterSection />
        </div>
      </main>
    </PageTransition>
  );
}