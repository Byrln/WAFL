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
import { CalendarDays, MapPin, Trophy, Clock } from "lucide-react";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const item = await prisma.event.findUnique({ where: { id } });
  if (!item) return { title: "Event Not Found" };
  const url = `${getSiteUrl()}/events/${item.id}`;
  return {
    title: `${item.title}`,
    description: `${new Date(item.date).toLocaleDateString()} • ${item.location}`,
    alternates: { canonical: url },
    openGraph: {
      title: item.title,
      description: `${item.time} • ${item.location}`,
      url,
      images: [{ url: `${getSiteUrl()}${item.featuredImage}`, width: 1200, height: 630 }],
    },
  };
}

export default async function EventDetailPage({ params }: Params) {
  const { id } = await params;
  const item = await prisma.event.findUnique({ where: { id } });
  if (!item) return notFound();

  const sanitized = DOMPurify.sanitize(item.descriptionHtml);
  const upcoming = await prisma.event.findMany({ where: { status: "upcoming", id: { not: item.id } }, take: 4, orderBy: { date: "asc" } });

  // Try to parse structured schedule if provided as JSON
  type ScheduleItem = { date: string; time: string; event: string; category?: string; stage?: string };
  let scheduleItems: ScheduleItem[] = [];
  if (item.schedule) {
    try {
      const parsed = JSON.parse(item.schedule);
      if (Array.isArray(parsed)) scheduleItems = parsed as ScheduleItem[];
    } catch {
      // Fallback: leave empty; will render rich text below if needed
    }
  }

  return (
    <PageTransition>
      <main className="min-h-screen">
        <Navbar />

        {/* Hero Banner */}
        <div className="relative w-full">
          <div className="relative h-[280px] sm:h-[420px] lg:h-[520px]">
            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${item.featuredImage})` }} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            <div className="relative z-10 h-full flex items-end justify-center text-center">
              <div className="max-w-5xl mx-auto w-full px-6 pb-8">
                <h1 className="text-white font-rem font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight">{item.title}</h1>
                <p className="text-blue-100 font-pt-sans-caption mt-2 flex flex-wrap items-center justify-center gap-2">
                  <span className="inline-flex items-center gap-1"><CalendarDays size={16}/> {new Date(item.date).toLocaleDateString()}</span>
                  <span className="inline-flex items-center gap-1"><Clock size={16}/> {item.time}</span>
                  <span className="inline-flex items-center gap-1"><MapPin size={16}/> {item.location}</span>
                  <span className="inline-flex items-center gap-1"><Trophy size={16}/> Championship</span>
                </p>
                <div className="mt-4 flex items-center justify-center gap-3">
                  {item.registrationLink && (
                    <a href={item.registrationLink} target="_blank" className="bg-[#1F2A6B] hover:bg-blue-800 text-white px-5 py-2.5 rounded shadow hover:shadow-lg">Register Now</a>
                  )}
                  <a href={item.featuredImage} download className="border border-white text-white hover:bg-white/10 px-5 py-2.5 rounded">Download Event Poster</a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Summary Section */}
        <div className="bg-white -mt-24 sm:-mt-28 lg:-mt-32">
          <AnimatedSection>
            <section className="px-4 sm:px-6 lg:px-8 py-12">
              <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-8 items-start">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Event Overview</h2>
                  <article className="prose max-w-none" dangerouslySetInnerHTML={{ __html: sanitized }} />
                  <ul className="mt-4 space-y-2 text-sm text-gray-700">
                    <li className="flex items-center gap-2"><CalendarDays size={16}/> <strong>Date:</strong> {new Date(item.date).toLocaleDateString()}</li>
                    <li className="flex items-center gap-2"><MapPin size={16}/> <strong>Venue:</strong> {item.location}</li>
                    <li className="flex items-center gap-2"><Trophy size={16}/> <strong>Hosted by:</strong> World Armlifting Federation</li>
                    {item.registrationLink && (<li className="flex items-center gap-2"><Clock size={16}/> <strong>Registration:</strong> Open</li>)}
                  </ul>
                </div>
                <div className="relative w-full h-64 sm:h-96 rounded-xl overflow-hidden">
                  <Image src={item.featuredImage} alt={item.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 960px" />
                  {/* Optional promo overlay button */}
                  <div className="absolute inset-0 flex items-end justify-end p-4">
                    <button className="bg-white/80 hover:bg-white text-[#1F2A6B] px-4 py-2 rounded shadow">Watch Promo Video</button>
                  </div>
                </div>
              </div>
            </section>
          </AnimatedSection>

          {/* Schedule Section */}
          <AnimatedSection>
            <section className="px-4 sm:px-6 lg:px-8 pb-8">
              <div className="max-w-7xl mx-auto">
                <h2 className="text-2xl font-bold mb-4">📅 Event Schedule</h2>
                {scheduleItems.length > 0 ? (
                  <div className="overflow-x-auto rounded-xl border">
                    <table className="min-w-full text-sm">
                      <thead>
                        <tr className="bg-[#1F2A6B] text-white text-left">
                          <th className="p-3">Date</th>
                          <th className="p-3">Time</th>
                          <th className="p-3">Event</th>
                          <th className="p-3">Category</th>
                          <th className="p-3">Stage</th>
                        </tr>
                      </thead>
                      <tbody>
                        {scheduleItems.map((s, i) => (
                          <tr key={i} className="border-t hover:bg-[#F5F7FA]">
                            <td className="p-3">{s.date}</td>
                            <td className="p-3">{s.time}</td>
                            <td className="p-3">{s.event}</td>
                            <td className="p-3">{s.category ?? "—"}</td>
                            <td className="p-3">{s.stage ?? "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-600">Schedule details will be updated soon.</p>
                )}
              </div>
            </section>
          </AnimatedSection>

          {/* Registration Section */}
          <AnimatedSection>
            <section className="px-4 sm:px-6 lg:px-8 py-10">
              <div className="max-w-7xl mx-auto bg-[#1F2A6B] text-white rounded-xl p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold">Ready to Compete?</h3>
                    <p className="text-blue-100 mt-1">Join athletes worldwide in this prestigious event. Register early to secure your spot.</p>
                    <p className="text-blue-200 text-xs mt-1">Open to verified WAF members only.</p>
                  </div>
                  <div>
                    <a href={item.registrationLink ?? "/register"} target="_blank" className="inline-block bg-white text-[#1F2A6B] px-4 py-2 rounded shadow hover:shadow-lg">Register Now</a>
                  </div>
                </div>
              </div>
            </section>
          </AnimatedSection>

          {/* Gallery Section */}
          {item.gallery?.length > 0 && (
            <AnimatedSection>
              <section className="px-4 sm:px-6 lg:px-8 pb-10">
                <div className="max-w-7xl mx-auto">
                  <h2 className="text-2xl font-bold mb-4">Event Highlights</h2>
                  <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
                    {item.gallery.map((src, i) => (
                      <a key={i} href={src} target="_blank" className="relative w-full h-40 sm:h-48 lg:h-56 overflow-hidden rounded-xl">
                        <Image src={src} alt={`Highlight ${i + 1}`} fill className="object-cover transition-transform duration-300 hover:scale-105" />
                      </a>
                    ))}
                  </div>
                </div>
              </section>
            </AnimatedSection>
          )}

          {/* Location Map */}
          <AnimatedSection>
            <section className="px-4 sm:px-6 lg:px-8 pb-10">
              <div className="max-w-7xl mx-auto">
                <h2 className="text-2xl font-bold mb-4">📍 How to Get There</h2>
                <div className="w-full h-64 sm:h-80 rounded-xl overflow-hidden border">
                  <iframe
                    title="Event Location"
                    src={`https://www.google.com/maps?q=${encodeURIComponent(item.location)}&output=embed`}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                <p className="text-sm text-gray-700 mt-3">Check nearby hotels and transportation options for a smooth experience.</p>
              </div>
            </section>
          </AnimatedSection>

          {/* Related Events */}
          <AnimatedSection>
            <section className="px-4 sm:px-6 lg:px-8 pb-16">
              <div className="max-w-7xl mx-auto">
                <h2 className="text-2xl font-bold mb-4">You May Also Like</h2>
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {upcoming.map((e) => (
                    <li key={e.id} className="rounded-xl overflow-hidden border bg-white">
                      <div className="relative w-full h-32">
                        <Image src={e.featuredImage} alt={e.title} fill className="object-cover" />
                      </div>
                      <div className="p-4">
                        <a href={`/events/${e.id}`} className="font-semibold hover:underline">{e.title}</a>
                        <p className="text-xs text-gray-600">{new Date(e.date).toLocaleDateString()} • {e.location}</p>
                        <a href={`/events/${e.id}`} className="mt-2 inline-block text-[#1F2A6B] hover:underline">View Details →</a>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </AnimatedSection>

          {/* Footer */}
          <div className="mx-4 sm:mx-8 md:mx-12 pb-4">
            <FooterSection />
          </div>
        </div>
      </main>
    </PageTransition>
  );
}