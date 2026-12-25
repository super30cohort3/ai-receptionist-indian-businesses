"use client";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useState } from "react";
import VideoDemo from "@/components/VideoDemo";
const HeroNixi = dynamic(() => import("@/components/HeroNixi"), { ssr: false });
const FloatingNixi = dynamic(() => import("@/components/FloatingNixi"), { ssr: false });

const Demo = dynamic(() => import("@/components/Demo"), { ssr: false });
const features = [["📞","AI Call Reception","Answers incoming business calls 24/7."],["🗣️","Indian Language Support","Understands Hindi, English and Hinglish."],["📅","Smart Appointment Booking","Automatically checks availability and books appointments."],["💬","WhatsApp Confirmations","Sends booking confirmations and reminders."],["🔁","Missed Call Recovery","Helps businesses recover lost customers."],["🤝","Human Handover","Transfers complicated calls to a real person."]];
const steps = [["🏥","Connect Your Business"],["📲","Nixi Answers Customer Calls"],["🗓️","Nixi Books Appointments"],["✅","Customers Receive WhatsApp Confirmations"]];
const bubbles = [["📞 Incoming call","left-0 top-10"],["✅ Appointment booked","right-0 top-1/4"],["💬 WhatsApp confirmed","left-0 bottom-1/4"],["🟢 Online 24/7","right-0 bottom-12"]];
const reveal = { initial: { opacity: 0, y: 30 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } };
const H = ({ children }: { children: string }) => <h2 className="mb-8 text-center text-3xl font-extrabold text-deep">{children}</h2>;
const Logo = () => <span className="flex items-center gap-2 text-2xl font-extrabold text-deep">
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 21C5 16 2 12.5 2 8.5a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 4-3 7.500-10 12.500Z"/><path d="M12 8v6M9 11h6"/></svg>NIVARA</span>;

export default function Home() {
  const [hello, setHello] = useState(false);
  return <>
  <main className="overflow-x-hidden">
    <nav className="sticky top-0 z-20 flex items-center justify-between bg-cream/90 px-5 py-3 backdrop-blur">
      <a href="#top"><Logo /></a>
      <div className="hidden gap-6 font-semibold md:flex"><a href="#features">Features</a><a href="#nixi">Nixi</a><a href="#demo">Demo</a><a href="#how">How it works</a></div>
      <a href="/join" className="btn !px-4 !py-2">JOIN HERE ♥</a>
    </nav>

    <section id="top" className="mx-auto grid min-h-[90svh] max-w-6xl items-center gap-6 px-5 py-8 md:grid-cols-2">
      <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
        <p className="font-bold text-rose">Care. Anytime.</p>
        <h1 className="my-4 text-4xl font-extrabold leading-tight text-deep md:text-6xl">Your Business Deserves a Receptionist. Meet Nixi!</h1>
        <p className="mb-6 text-lg">Your friendly AI receptionist that answers calls, books appointments and takes care of your customers 24/7.</p>
        <div className="flex flex-wrap gap-3"><a href="/join" className="btn">JOIN HERE ♥</a>
          <a href="/nixi" className="rounded-full border-2 border-rose px-6 py-3 font-bold text-deep">Meet Nixi</a></div>
      </motion.div>
      <div className="relative flex h-[75svh] items-center justify-center">
        <div onClick={() => setHello(!hello)} className="relative h-full w-full"><HeroNixi /></div>
        {bubbles.map(([t, p], i) => <motion.div key={t} animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 3 + i * .5 }} className={`pointer-events-none absolute ${p} rounded-2xl bg-white/90 px-3 py-2 text-xs font-bold shadow-lg`}>{t}</motion.div>)}
        {hello && <motion.p role="status" initial={{ scale: .6 }} animate={{ scale: 1 }} className="absolute bottom-4 max-w-xs rounded-3xl bg-deep p-4 text-center text-white shadow-xl">Hey! I&apos;m Nixi, your friendly AI receptionist. How can I help you today?</motion.p>}
      </div>
    </section>

    <section id="nixi" className="mx-auto max-w-4xl scroll-mt-20 px-5 py-16"><H>Meet Nixi in Action</H>
      <p className="-mt-6 mb-6 text-center">Your friendly AI receptionist, always ready to help.</p><VideoDemo /></section>

    <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16"><H>Meet Your New Receptionist</H>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{features.map(([i, t, d]) => <motion.div key={t} {...reveal} whileHover={{ y: -8, rotateX: 6 }} className="card p-6">
        <div className="mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-white text-3xl shadow-lg">{i}</div><h3 className="font-bold text-deep">{t}</h3><p>{d}</p></motion.div>)}</div></section>


    <section id="demo" className="mx-auto max-w-4xl scroll-mt-20 px-5 py-16"><H>Experience Nixi in Action</H><Demo /></section>

    <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16"><H>How NIVARA Works</H>
      <ol className="grid gap-5 md:grid-cols-4">{steps.map(([i, t], n) => <motion.li key={t} {...reveal} transition={{ delay: n * .15 }} className="card relative p-6 text-center">
        <div className="text-5xl drop-shadow-lg">{i}</div><p className="mt-3 font-bold">{n + 1}. {t}</p>{n < 3 && <span className="absolute -right-4 top-1/2 hidden text-2xl text-rose md:block">→</span>}</motion.li>)}</ol></section>

    <footer className="bg-blush p-6 text-center font-bold text-deep">NIVARA – Care. Anytime.</footer>
  </main>
  <FloatingNixi />
  </>;
}
