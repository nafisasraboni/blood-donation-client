"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Droplet,
  HeartHandshake,
  Mail,
  MapPin,
  Phone,
  Search,
  Send,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { Button, ButtonLink, Card, CardContent, Input, Label, Textarea } from "@/components/ui";

const features = [
  {
    icon: Search,
    title: "Find Donors",
    text: "Search active donors by blood group, district, and upazila in just a few seconds.",
  },
  {
    icon: Droplet,
    title: "Request Blood",
    text: "Post a clear donation request with hospital, date, time, and location details.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Community",
    text: "Every account is registered with blood group and location information for safer matching.",
  },
  {
    icon: HeartHandshake,
    title: "Save Lives",
    text: "One donation can save up to three lives. A small action can mean everything to a family.",
  },
];

const steps = [
  {
    icon: Users,
    title: "Search or request",
    text: "Find a matching donor nearby or publish a blood request for someone who needs help.",
  },
  {
    icon: UserCheck,
    title: "Connect and confirm",
    text: "A donor accepts the request, and the status changes to in-progress with donor details.",
  },
  {
    icon: CheckCircle2,
    title: "Donate and complete",
    text: "Visit the hospital at the scheduled time, donate safely, and mark the request as done.",
  },
];

export default function Home() {
  return (
    <div className="bg-slate-50">
      <section className="relative overflow-hidden bg-gradient-to-br from-red-700 via-red-600 to-rose-600 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-rose-300/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 lg:grid-cols-[1.15fr_0.85fr] lg:py-28">
          <div>
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-red-50"
            >
              <Droplet size={14} fill="currentColor" /> Community blood network in Bangladesh
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="mt-5 max-w-2xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-[3.4rem]"
            >
              Donate blood. Give someone another tomorrow.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12 }}
              className="mt-5 max-w-xl text-base leading-7 text-red-50 sm:text-lg"
            >
              LifeDrop connects blood donors with people who urgently need blood — making the
              process simple, fast, and transparent across Bangladesh.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <ButtonLink
                href="/register"
                size="lg"
                variant="secondary"
                className="bg-white text-red-700 hover:bg-red-50"
              >
                Join as a donor <ArrowRight size={17} />
              </ButtonLink>
              <ButtonLink
                href="/search"
                size="lg"
                variant="outline"
                className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
              >
                <Search size={17} /> Search Donors
              </ButtonLink>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-9 flex flex-wrap gap-x-8 gap-y-3 text-sm text-red-50"
            >
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 size={16} /> 64 districts covered
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 size={16} /> 497 upazilas
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 size={16} /> 8 blood groups
              </span>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18 }}
            className="hidden lg:block"
          >
            <div className="rounded-3xl border border-white/20 bg-white/10 p-6 shadow-2xl backdrop-blur-sm">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-red-600 shadow-sm">
                  <Droplet size={28} fill="currentColor" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-red-100">
                    Every drop counts
                  </p>
                  <p className="mt-1 text-xl font-bold">One donation can save up to 3 lives</p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3">
                {[
                  { value: "64", label: "Districts" },
                  { value: "497", label: "Upazilas" },
                  { value: "8", label: "Blood groups" },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl bg-white/10 px-3 py-4 text-center">
                    <p className="text-2xl font-bold">{item.value}</p>
                    <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wide text-red-100">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 space-y-2.5 text-sm text-red-50">
                <p className="flex items-center gap-2.5"><ShieldCheck size={16} /> Verified donor profiles</p>
                <p className="flex items-center gap-2.5"><Clock size={16} /> Clear request status tracking</p>
                <p className="flex items-center gap-2.5"><HeartHandshake size={16} /> Built for community support</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="mb-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-red-600">Why LifeDrop</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Built to make blood donation easier
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">
            A focused platform for donors, recipients, volunteers, and administrators — without
            unnecessary friction.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.07 }}
              className="h-full"
            >
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardContent className="flex h-full flex-col p-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <feature.icon size={24} />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-slate-900">{feature.title}</h3>
                  <p className="text-sm leading-6 text-slate-600">{feature.text}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-12 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-red-600">How it works</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Three simple steps
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="h-full"
              >
                <Card className="h-full">
                  <CardContent className="p-6">
                    <div className="mb-4 flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600 text-white">
                        <step.icon size={21} />
                      </div>
                      <span className="text-sm font-bold text-red-200">0{index + 1}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">{step.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{step.text}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-2xl border border-red-100 bg-red-50 px-6 py-6 sm:flex-row">
            <div>
              <p className="text-lg font-semibold text-slate-900">Someone nearby may need blood today.</p>
              <p className="mt-1 text-sm text-slate-600">Browse pending requests and offer your support.</p>
            </div>
            <ButtonLink href="/donation-requests" className="shrink-0">
              View pending requests <ArrowRight size={16} />
            </ButtonLink>
          </div>
        </div>
      </section>

      <section id="contact" className="mx-auto max-w-6xl px-4 py-20">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-red-600">Contact us</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Get in touch
            </h2>
            <p className="mt-3 max-w-md leading-7 text-slate-600">
              Have a question about donating blood or using the platform? Send us a message or call
              our support number.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                  <Phone size={18} />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Contact number</p>
                  <a href="tel:+8801711111111" className="mt-0.5 block font-semibold text-slate-900 hover:text-red-600">
                    +880 1711-111111
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                  <Mail size={18} />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Email</p>
                  <a href="mailto:blooddonation@lifedrop.dev" className="mt-0.5 block font-semibold text-slate-900 hover:text-red-600">
                    blooddonation@lifedrop.dev
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                  <MapPin size={18} />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Location</p>
                  <p className="mt-0.5 font-semibold text-slate-900">Dhaka, Bangladesh</p>
                </div>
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
    <Card>
      <CardContent className="p-6">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setSent(true);
          }}
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="contact-name">Your name</Label>
              <Input id="contact-name" required placeholder="Full name" autoComplete="name" />
            </div>
            <div>
              <Label htmlFor="contact-email">Your email</Label>
              <Input id="contact-email" required type="email" placeholder="you@example.com" autoComplete="email" />
            </div>
          </div>
          <div>
            <Label htmlFor="contact-message">Message</Label>
            <Textarea id="contact-message" required rows={5} placeholder="How can we help you?" />
          </div>

          {sent && (
            <p role="status" className="rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              Thanks for reaching out! We will get back to you soon.
            </p>
          )}

          <Button type="submit" className="w-full" disabled={sent}>
            <Send size={15} /> {sent ? "Message sent" : "Send message"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
