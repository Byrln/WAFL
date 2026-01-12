"use client";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/Navbar";
import PageTransition from "@/components/PageTransition";
import AnimatedSection from "@/components/AnimatedSection";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import FooterSection from "@/components/sections/FooterSection";
import { Trophy, Flag, BarChart3, Globe, Search, User } from "lucide-react";

type RecordItem = {
  id: string;
  athleteName: string;
  country: string;
  category: string;
  gender: string;
  weightLifted: number;
  date: string;
  competition: string;
  isWorldRecord: boolean;
  isFederationRecord: boolean;
};

async function fetchRecords(): Promise<RecordItem[]> {
  const res = await fetch("/api/records", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load records");
  return res.json();
}

export default function RecordsPage() {
  const { data, isLoading, error } = useQuery({ queryKey: ["records"], queryFn: fetchRecords });
  const disciplines = useMemo(() => Array.from(new Set((data ?? []).map((r) => r.category))).sort(), [data]);
  const genders = useMemo(() => Array.from(new Set((data ?? []).map((r) => r.gender))).sort(), [data]);

  const weightClasses = useMemo(() => {
    const classes = new Set<string>();
    for (const r of data ?? []) {
      const match = r.category.match(/[+\-]?\d+\s?kg/i);
      if (match) classes.add(match[0].replace(/\s+/g, ""));
    }
    return Array.from(classes).sort((a, b) => parseInt(a) - parseInt(b));
  }, [data]);

  const [tab, setTab] = useState<"world" | "continental" | "national">("world");
  const [gender, setGender] = useState("");
  const [discipline, setDiscipline] = useState("");
  const [weightClass, setWeightClass] = useState("");
  const [search, setSearch] = useState("");

  const continentMap: Record<string, string> = {
    USA: "North America",
    Mongolia: "Asia",
    Russia: "Europe",
    UK: "Europe",
    Canada: "North America",
    Germany: "Europe",
    China: "Asia",
    Japan: "Asia",
  };

  const filtered = useMemo(() => {
    const items = (data ?? []).filter((r) => {
      const byTab =
        tab === "world"
          ? r.isWorldRecord
          : tab === "national"
          ? !r.isWorldRecord
          : !r.isWorldRecord; // continental fallback until data includes continent
      const byGender = !gender || r.gender === gender;
      const byDiscipline = !discipline || r.category === discipline;
      const byWeightClass = !weightClass || (r.category && r.category.toLowerCase().includes(weightClass.toLowerCase()));
      const bySearch = !search ||
        r.athleteName.toLowerCase().includes(search.toLowerCase()) ||
        r.country.toLowerCase().includes(search.toLowerCase());
      return byTab && byGender && byDiscipline && byWeightClass && bySearch;
    });
    return items.sort((a, b) => b.weightLifted - a.weightLifted);
  }, [data, tab, gender, discipline, weightClass, search]);

  const topWorld = useMemo(() => {
    const items = (data ?? []).filter((r) => r.isWorldRecord).sort((a, b) => b.weightLifted - a.weightLifted);
    return items.slice(0, 3);
  }, [data]);

  // Count-up animation helper
  function useCountUp(value: number, duration = 800) {
    const [display, setDisplay] = useState(0);
    useEffect(() => {
      let raf: number;
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        setDisplay(Math.round(value * progress * 100) / 100);
        if (progress < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }, [value, duration]);
    return display.toFixed(2);
  }

  return (
    <PageTransition>
      <main className="min-h-screen">
        <Navbar />

        {/* Hero Banner */}
        <div className="relative w-full">
          <div className="relative h-[260px] sm:h-[380px] lg:h-[480px]">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: "url('/assets/Herosection.png')" }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/50 to-black/70" />
            <div className="relative z-10 h-full flex items-end">
              <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-8">
                <h1 className="text-white font-rem font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight">
                  WORLD ARMLIFTING RECORDS
                </h1>
                <p className="text-blue-100 mt-2">Recognizing the strongest athletes and their official achievements.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Breadcrumb */}
        <div className="bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 text-sm text-[#6B6B6B]">
            <a href="/" className="hover:underline">Home</a> / <span className="text-[#0F0F0F]">Records</span>
          </div>
        </div>

        {/* Tabs, Filters and Results */}
        <div className="bg-white">
          <AnimatedSection>
            <section className="px-4 sm:px-6 lg:px-8 py-12">
              <div className="max-w-[1200px] mx-auto">
                {/* Tabs */}
                <div className="flex flex-wrap gap-3 mb-6">
                  <button onClick={() => setTab("world")} className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${tab === "world" ? "bg-[#1F2A6B] text-white" : "bg-white text-[#0F0F0F]"}`}>
                    <Trophy size={18} /> World Records
                  </button>
                  <button onClick={() => setTab("continental")} className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${tab === "continental" ? "bg-[#1F2A6B] text-white" : "bg-white text-[#0F0F0F]"}`}>
                    <Globe size={18} /> Continental Records
                  </button>
                  <button onClick={() => setTab("national")} className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${tab === "national" ? "bg-[#1F2A6B] text-white" : "bg-white text-[#0F0F0F]"}`}>
                    <Flag size={18} /> National Records
                  </button>
                </div>

                {/* Filter Bar */}
                <div className="sticky top-2 z-10 bg-white/90 backdrop-blur border rounded-xl p-3 sm:p-4 mb-6">
                  <div className="grid sm:grid-cols-5 gap-3">
                    <div className="relative">
                      <Search size={16} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input className="pl-7 pr-2 border border-gray-300 p-2 rounded bg-white w-full" placeholder="Search athlete or country" value={search} onChange={(e) => setSearch(e.target.value)} />
                    </div>
                    <select className="border border-gray-300 p-2 rounded bg-white" value={gender} onChange={(e) => setGender(e.target.value)}>
                      <option value="">Gender: All</option>
                      {genders.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                    <select className="border border-gray-300 p-2 rounded bg-white" value={discipline} onChange={(e) => setDiscipline(e.target.value)}>
                      <option value="">Discipline: All</option>
                      {disciplines.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <select className="border border-gray-300 p-2 rounded bg-white" value={weightClass} onChange={(e) => setWeightClass(e.target.value)}>
                      <option value="">Weight Class: All</option>
                      {weightClasses.map((wc) => (
                        <option key={wc} value={wc}>{wc}</option>
                      ))}
                    </select>
                    <button className="bg-[#1F2A6B] text-white rounded px-3 py-2 hover:shadow hover:shadow-blue-300/50 transition-shadow">Filter Results</button>
                  </div>
                </div>

                {isLoading && (
                  <div className="animate-pulse">
                    <div className="h-8 bg-gray-200 rounded mb-3" />
                    <div className="h-8 bg-gray-200 rounded mb-3" />
                    <div className="h-8 bg-gray-200 rounded" />
                  </div>
                )}
                {error && <p className="text-red-600">{(error as Error).message}</p>}

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="min-w-full rounded-xl overflow-hidden border border-gray-200">
                    <thead>
                      <tr className="text-left sticky top-0 z-10 bg-[#1F2A6B] text-white">
                        <th className="p-3">Rank</th>
                        <th className="p-3">Athlete</th>
                        <th className="p-3">Country</th>
                        <th className="p-3">Event</th>
                        <th className="p-3">Weight Class</th>
                        <th className="p-3">Record (kg)</th>
                        <th className="p-3">Date</th>
                        <th className="p-3">Competition</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.length === 0 && !isLoading && (
                        <tr>
                          <td colSpan={8} className="p-6 text-center text-gray-500">No records match the filters.</td>
                        </tr>
                      )}
                      {filtered.map((r, i) => {
                        const display = useCountUp(r.weightLifted);
                        const wc = (r.category.match(/[+\-]?\d+\s?kg/i)?.[0] ?? "—").replace(/\s+/g, "");
                        return (
                          <tr key={r.id} className="border-t odd:bg-white even:bg-[#f8f8f8] hover:bg-[#eaeaea]">
                            <td className="p-3">{i + 1}</td>
                            <td className="p-3 font-medium">
                              {r.athleteName}
                              {r.isWorldRecord && (
                                <span className="ml-2 text-xs text-white bg-red-600 px-2 py-0.5 rounded">World Record</span>
                              )}
                              {!r.isWorldRecord && r.isFederationRecord && (
                                <span className="ml-2 text-xs text-white bg-blue-600 px-2 py-0.5 rounded">Federation Record</span>
                              )}
                            </td>
                            <td className="p-3">{r.country}</td>
                            <td className="p-3">{r.category}</td>
                            <td className="p-3">{wc}</td>
                            <td className="p-3 font-semibold">{display}</td>
                            <td className="p-3">{new Date(r.date).toLocaleDateString()}</td>
                            <td className="p-3">{r.competition}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden grid gap-4">
                  {filtered.length === 0 && !isLoading && (
                    <p className="text-center text-gray-500">No records match the filters.</p>
                  )}
                  {filtered.map((r, i) => {
                    const display = useCountUp(r.weightLifted);
                    const wc = (r.category.match(/[+\-]?\d+\s?kg/i)?.[0] ?? "—").replace(/\s+/g, "");
                    return (
                      <div key={r.id} className="border border-gray-200 rounded-xl p-4 bg-white">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#F5F7FA] flex items-center justify-center">
                              <User size={20} className="text-gray-400" />
                            </div>
                            <div>
                              <p className="font-semibold">#{i + 1} {r.athleteName}</p>
                              <p className="text-sm text-[#6B6B6B]">{r.country}</p>
                            </div>
                          </div>
                          <div className="text-2xl font-extrabold text-[#1F2A6B]">{display}</div>
                        </div>
                        <div className="mt-2 text-sm">
                          <p>{r.category} • {wc}</p>
                          <p className="text-[#6B6B6B]">{r.competition} • {new Date(r.date).toLocaleDateString()}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Top 3 All-Time World Records */}
                <div className="mt-12">
                  <h2 className="text-2xl font-bold mb-4">Top 3 All-Time World Records</h2>
                  <div className="grid sm:grid-cols-3 gap-4">
                    {topWorld.map((r) => (
                      <div key={r.id} className="relative rounded-2xl overflow-hidden bg-black text-white">
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/60" />
                        <Image src="/assets/portrait1.png" alt={r.athleteName} width={600} height={360} className="w-full h-40 object-cover" />
                        <div className="p-4">
                          <p className="text-lg font-extrabold">{r.athleteName} • {r.country}</p>
                          <p className="text-blue-100">{r.category}</p>
                          <p className="mt-2 text-3xl font-extrabold">{r.weightLifted.toFixed(2)} kg</p>
                          <a href="#" className="mt-3 inline-block bg-[#DA251C] text-white px-4 py-2 rounded hover:shadow">View Athlete Profile →</a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Simple Visualization */}
                <div className="mt-12">
                  <h3 className="text-lg font-bold mb-2 inline-flex items-center gap-2"><BarChart3 size={18}/> Top 5 in discipline {discipline || "(all)"}</h3>
                  {(() => {
                    const source = filtered.filter((r) => !discipline || r.category === discipline).slice(0, 5);
                    const max = Math.max(1, ...source.map((r) => r.weightLifted));
                    return (
                      <ul className="space-y-2">
                        {source.map((r) => (
                          <li key={r.id} className="flex items-center gap-3">
                            <span className="w-40 truncate text-sm">{r.athleteName}</span>
                            <div className="flex-1 h-3 bg-[#F5F7FA] rounded">
                              <div className="h-3 bg-[#1F2A6B] rounded" style={{ width: `${(r.weightLifted / max) * 100}%` }} />
                            </div>
                            <span className="w-20 text-right text-sm font-semibold">{r.weightLifted.toFixed(1)}kg</span>
                          </li>
                        ))}
                      </ul>
                    );
                  })()}
                </div>

                {/* Record Submission CTA */}
                <div className="mt-12 bg-[#1F2A6B] text-white rounded-xl p-6">
                  <h3 className="text-xl font-bold">Submit a New Record</h3>
                  <p className="text-blue-100 mt-1">Federation officials can add or update verified results through the Admin Dashboard.</p>
                  <a href="/admin/news" className="mt-3 inline-block bg-white text-[#1F2A6B] px-4 py-2 rounded hover:shadow">Go to Dashboard</a>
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