"use client";
import PageTransition from "@/components/PageTransition";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import * as React from "react";

export default function AdminDashboardPage() {
  const [stats, setStats] = React.useState<{ news: number; events: number; records: number; loading: boolean; error?: string }>({ news: 0, events: 0, records: 0, loading: true });
  React.useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [n, e, r] = await Promise.all([
          fetch("/api/news").then((res) => res.json()),
          fetch("/api/events").then((res) => res.json()),
          fetch("/api/records").then((res) => res.json()),
        ]);
        if (!active) return;
        setStats({ news: n.length ?? 0, events: e.length ?? 0, records: r.length ?? 0, loading: false });
      } catch (err) {
        if (!active) return;
        setStats((s) => ({ ...s, loading: false, error: "Статистик ачааллахад алдаа гарлаа" }));
      }
    })();
    return () => {
      active = false;
    };
  }, []);
  const createNews = useMutation({
    mutationFn: async () => {
      const payload = {
        title: "WALF Press Release: New Season Kickoff",
        contentHtml:
          "<p>The WALF federation announces the kickoff of the new season with updated rules and expanded events calendar.</p>",
        author: "Admin",
        featuredImage: "/assets/news1.png",
        categories: ["Announcement"],
        featured: true,
      };
      const res = await fetch("/api/news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create news");
      return res.json();
    },
  });

  const createEvent = useMutation({
    mutationFn: async () => {
      const payload = {
        title: "Continental Arm Lifting Open 2025",
        descriptionHtml:
          "<p>A major continental event featuring elite competitions across multiple categories with international judges.</p>",
        date: new Date().toISOString(),
        time: "09:00 AM",
        location: "Berlin Arena, Germany",
        registrationLink: "https://example.com/register",
        featuredImage: "/assets/news2.png",
        gallery: ["/assets/news2.png", "/assets/news3.png"],
        schedule: JSON.stringify([
          { date: "Aug 10", time: "09:00 AM", event: "Weigh-ins", stage: "Hall B" },
          { date: "Aug 11", time: "10:00 AM", event: "Main Event", stage: "Arena" },
        ]),
        status: "upcoming",
      };
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create event");
      return res.json();
    },
  });

  const createRecords = useMutation({
    mutationFn: async () => {
      const samples = [
        {
          athleteName: "John Strong",
          country: "USA",
          category: "Rolling Thunder -80kg",
          gender: "Male",
          weightLifted: 135.5,
          date: new Date().toISOString(),
          competition: "WALF Nationals",
          isWorldRecord: true,
          isFederationRecord: true,
        },
        {
          athleteName: "Ana Power",
          country: "Germany",
          category: "Axle Lift -70kg",
          gender: "Female",
          weightLifted: 92.0,
          date: new Date().toISOString(),
          competition: "Berlin Open",
          isWorldRecord: false,
          isFederationRecord: true,
        },
        {
          athleteName: "Batu Tseren",
          country: "Mongolia",
          category: "Rolling Thunder -90kg",
          gender: "Male",
          weightLifted: 140.0,
          date: new Date().toISOString(),
          competition: "Asia Cup",
          isWorldRecord: false,
          isFederationRecord: true,
        },
      ];
      for (const s of samples) {
        const res = await fetch("/api/records", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(s),
        });
        if (!res.ok) throw new Error("Failed to create a record sample");
      }
      return { ok: true };
    },
  });

  return (
    <PageTransition>
      {/* Статистик */}
      <div className="max-w-6xl mx-auto px-6 pt-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Мэдээ</CardTitle>
            <CardDescription>Нийт нийтлэгдсэн болон ноорог</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.loading ? "--" : stats.news}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Үйл явдлууд</CardTitle>
            <CardDescription>Ирээдүй болон өнгөрсөн үйл явдлууд</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.loading ? "--" : stats.events}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Бүртгэлүүд</CardTitle>
            <CardDescription>Баталгаажсан тамирчны бүртгэлүүд</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.loading ? "--" : stats.records}</p>
          </CardContent>
        </Card>
      </div>

      {/* Үйлдлүүд */}
      <div className="max-w-6xl mx-auto px-6 pb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* News */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 flex flex-col">
          <h3 className="text-lg font-bold text-[#0F0F0F]">Мэдээ</h3>
          <p className="text-sm text-[#6B6B6B]">Зар мэдэгдэл, шинэчлэл үүсгэх.</p>
          <div className="mt-4 flex gap-3">
            <a href="/admin/news" className="rounded-lg px-4 py-2 bg-gray-100 hover:bg-gray-200 text-[#0F0F0F]">Нээх</a>
            <button
              className="rounded-lg px-4 py-2 bg-[#1F2A6B] text-white hover:bg-[#182054]"
              onClick={() => createNews.mutate()}
            >
              Жишээ нэмэх
            </button>
          </div>
          {createNews.isError && <p className="text-red-600 text-sm mt-2">Мэдээний жишээг нэмэхэд алдаа гарлаа.</p>}
          {createNews.isSuccess && <p className="text-green-700 text-sm mt-2">Мэдээний жишээ үүсгэгдлээ.</p>}
        </div>

      {/* Records */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 flex flex-col">
        <h3 className="text-lg font-bold text-[#0F0F0F]">Бүртгэлүүд</h3>
        <p className="text-sm text-[#6B6B6B]">Тамирчны бүртгэл, амжилтууд.</p>
        <div className="mt-4 flex gap-3">
          <a href="/admin/records" className="rounded-lg px-4 py-2 bg-gray-100 hover:bg-gray-200 text-[#0F0F0F]">Нээх</a>
          <button
            className="rounded-lg px-4 py-2 bg-[#1F2A6B] text-white hover:bg-[#182054]"
            onClick={() => createRecords.mutate()}
          >
            Жишээнүүд нэмэх
          </button>
        </div>
        {createRecords.isError && <p className="text-red-600 text-sm mt-2">Бүртгэлийн жишээг нэмэхэд алдаа гарлаа.</p>}
        {createRecords.isSuccess && <p className="text-green-700 text-sm mt-2">Бүртгэлийн жишээнүүд үүсгэгдлээ.</p>}
      </div>

      {/* Events */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 flex flex-col">
        <h3 className="text-lg font-bold text-[#0F0F0F]">Үйл явдлууд</h3>
        <p className="text-sm text-[#6B6B6B]">Хуваарь ба бүртгэлүүд.</p>
        <div className="mt-4 flex gap-3">
          <a href="/admin/events" className="rounded-lg px-4 py-2 bg-gray-100 hover:bg-gray-200 text-[#0F0F0F]">Нээх</a>
          <button
            className="rounded-lg px-4 py-2 bg-[#1F2A6B] text-white hover:bg-[#182054]"
            onClick={() => createEvent.mutate()}
          >
            Жишээ нэмэх
          </button>
        </div>
        {createEvent.isError && <p className="text-red-600 text-sm mt-2">Үйл явдлын жишээг нэмэхэд алдаа гарлаа.</p>}
        {createEvent.isSuccess && <p className="text-green-700 text-sm mt-2">Үйл явдлын жишээ үүсгэгдлээ.</p>}
      </div>
      </div>
    </PageTransition>
  );
}