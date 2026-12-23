"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { HeartHandshake, Droplets, Search, ShieldCheck, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui";
import { useState } from "react";

const features = [
  { icon: Search, title: "Find Donors", text: "Search for active blood donors by blood group and location in seconds." },
  { icon: Droplets, title: "Request Blood", text: "Create a donation request and get connected with willing donors nearby." },
  { icon: ShieldCheck, title: "Verified & Safe", text: "Every donor is registered with their blood group and full location details." },
  { icon: HeartHandshake, title: "Save Lives", text: "One donation can save up to three lives. Join the community today." },
];

export default function Home() {
  return (
    <div>
      <section className="bg-gradient-to-br from-red-700 via-red-600 to-rose-600 text-white">
        <div className="mx-auto max-w-6xl px-4 py-24 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-3xl text-4xl font-bold leading-tight sm:text-5xl"
          >
            Donate Blood, Save Lives
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mx-auto mt-5 max-w-2xl text-lg text-red-50"
          >
            LifeDrop connects blood donors with people who urgently need blood, making the donation process simple, fast, and transparent.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-4"
          >
            <Link href="/register">
              <Button size="lg" className="bg-white text-red-700 hover:bg-red-50">
                Join as a donor
              </Button>
            </Link>
            <Link href="/search">
              <Button size="lg" variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white/10">
                Search Donors
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold text-slate-900">Why LifeDrop?</h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">
            A reliable platform built to make blood donation easier for everyone in Bangladesh.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-red-50 text-red-600">
                <f.icon size={24} />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-slate-900">{f.title}</h3>
              <p className="text-sm leading-6 text-slate-600">{f.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Get in touch</h2>
            <p className="mt-3 text-slate-600">
              Have a question about donating blood or using the platform? Send us a message.
            </p>
            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-3 text-slate-700">
                <Phone size={18} className="text-red-600" /> +880 1711-111111
              </div>
              <div className="flex items-center gap-3 text-slate-700">
                <MapPin size={18} className="text-red-600" /> Dhaka, Bangladesh
              </div>
            </div>
          </div>
          <ContactForm />
        </div>
      </section>
    </div>
  );
}

function ContactForm() {
  const [sent, setSent] = useState(false);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
      className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-6"
    >
      <input required placeholder="Your name" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      <input required type="email" placeholder="Your email" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      <textarea required placeholder="Your message" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" rows={4} />
      <Button type="submit" disabled={sent} className="w-full">
        {sent ? "Message sent ✓" : "Send message"}
      </Button>
    </form>
  );
}
