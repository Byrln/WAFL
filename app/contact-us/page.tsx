"use client";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import PageTransition from "@/components/PageTransition";
import AnimatedSection from "@/components/AnimatedSection";

export default function ContactUsPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    inquiryType: "General",
  });

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed to send message");
      return res.json();
    },
  });

  return (
    <PageTransition>
      <main className="min-h-screen">
        <Navbar />

        {/* Hero / Header */}
        <div className="bg-gradient-to-b from-white via-blue-700 to-blue-600 py-16">
          <div className="relative flex items-center justify-center mx-1 sm:mx-3 lg:mx-5 rounded-xl sm:rounded-2xl overflow-hidden min-h-[220px]">
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: "url('/assets/grain.jpg')", opacity: 0.15 }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/40" />
            <div className="relative z-10 text-center text-white max-w-5xl mx-auto px-6 py-10">
              <h1 className="uppercase font-rem text-3xl sm:text-5xl lg:text-6xl font-extrabold bg-gradient-to-b from-gray-100 to-gray-800 bg-clip-text text-transparent">
                CONTACT US
              </h1>
              <p className="text-blue-100 font-pt-sans-caption mt-2">We’d love to hear from you.</p>
            </div>
          </div>
        </div>

        {/* Contact form and details */}
        <div className="bg-white -mt-20 sm:-mt-24 lg:-mt-28">
          <AnimatedSection>
            <section className="px-4 sm:px-6 lg:px-8 py-12">
              <div className="max-w-7xl mx-auto grid sm:grid-cols-3 gap-8">
                <form
                  className="sm:col-span-2 space-y-4 border border-gray-200 p-6 rounded-xl bg-white"
                  onSubmit={(e) => {
                    e.preventDefault();
                    mutation.mutate();
                  }}
                >
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Name</label>
                      <input
                        className="border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                        placeholder="Your full name"
                        value={form.name}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Email</label>
                      <input
                        type="email"
                        className="border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Subject</label>
                    <input
                      className="border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                      placeholder="What is this about?"
                      value={form.subject}
                      onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Inquiry Type</label>
                    <select
                      className="border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                      value={form.inquiryType}
                      onChange={(e) => setForm((f) => ({ ...f, inquiryType: e.target.value }))}
                    >
                      <option>General</option>
                      <option>Events</option>
                      <option>Records</option>
                      <option>Media</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Message</label>
                    <textarea
                      className="border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 w-full min-h-32"
                      placeholder="Write your message here"
                      value={form.message}
                      onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                      required
                    />
                  </div>
                  <button
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded disabled:opacity-60"
                    disabled={mutation.isPending || !form.name || !form.email || !form.subject || !form.message}
                  >
                    {mutation.isPending ? "Sending..." : "Send Message"}
                  </button>
                  {mutation.isError && <p className="text-red-600">{(mutation.error as Error).message}</p>}
                  {mutation.isSuccess && <p className="text-green-600">Message sent. We’ll get back soon.</p>}
                </form>

                <aside className="space-y-4 p-6 rounded-xl border border-gray-200 bg-white">
                  <div>
                    <h2 className="font-semibold">Office</h2>
                    <p>123 Strength Ave, Grip City</p>
                    <p>Phone: +1 555-1234</p>
                    <p>Email: info@waf.org</p>
                  </div>
                  <div>
                    <h2 className="font-semibold">Map</h2>
                    <a className="underline text-blue-600" href="https://maps.google.com" target="_blank">
                      Open location
                    </a>
                  </div>
                  <div>
                    <h2 className="font-semibold">Social</h2>
                    <div className="flex gap-3">
                      <a className="underline" href="#">Twitter</a>
                      <a className="underline" href="#">Facebook</a>
                      <a className="underline" href="#">Instagram</a>
                    </div>
                  </div>
                </aside>
              </div>
            </section>
          </AnimatedSection>
        </div>
      </main>
    </PageTransition>
  );
}