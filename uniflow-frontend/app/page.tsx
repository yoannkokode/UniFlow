"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import dynamic from "next/dynamic";

const HeroScene = dynamic(
  () => import("@/components/landing/HeroScene").then((m) => m.HeroScene),
  { ssr: false }
);
import {
  ArrowRight,
  Calendar,
  Bell,
  Users,
  Sparkles,
  Shield,
  Smartphone,
  Zap,
  MessageCircle,
  Star,
  Check,
} from "lucide-react";

const ease = [0.25, 0.1, 0.25, 1] as const;

function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease }}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/85 backdrop-blur-lg border-b border-slate-200 shadow-sm"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-sky-500 flex items-center justify-center shadow-md shadow-sky-500/30 group-hover:shadow-sky-500/50 group-hover:scale-105 transition-all">
            <span className="text-white font-black text-base">U</span>
          </div>
          <span className="text-xl font-extrabold text-slate-900 tracking-tight">UniFlow</span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <a href="#features" className="hover:text-sky-600 transition-colors">Fonctionnalités</a>
          <a href="#how" className="hover:text-sky-600 transition-colors">Comment ça marche</a>
          <a href="#premium" className="hover:text-sky-600 transition-colors">Premium</a>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/login"
            className="text-sm font-semibold text-slate-700 hover:text-slate-900 transition-colors px-3 py-2"
          >
            Se connecter
          </Link>
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-white bg-sky-500 hover:bg-sky-600 px-4 sm:px-5 py-2.5 rounded-xl transition-colors shadow-md shadow-sky-500/25"
            >
              S&apos;inscrire
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </div>
    </motion.nav>
  );
}

function Hero() {
  const prefersReduced = useReducedMotion();

  const fadeInUp = (delay = 0) => ({
    initial: prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease },
  });

  return (
    <section className="relative pt-32 pb-24 md:pt-40 md:pb-32 px-6 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(45%_35%_at_80%_20%,rgba(14,165,233,0.16),transparent_70%),radial-gradient(35%_40%_at_10%_80%,rgba(15,23,42,0.08),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[-10%] h-[60vh] -z-10 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(15,23,42,1) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,1) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.05fr_1fr] gap-16 lg:gap-20 items-center">
        <div className="space-y-8">
          <motion.div
            {...fadeInUp(0)}
            className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-full px-3.5 py-1.5 shadow-sm"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75 animate-ping" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-500" />
            </span>
            <span className="text-xs font-bold text-slate-700 tracking-wide">
              Pigier Bénin · Nouvelle plateforme étudiante
            </span>
          </motion.div>

          <motion.h1
            {...fadeInUp(0.08)}
            className="text-5xl md:text-6xl lg:text-[4.25rem] font-extrabold leading-[1.05] tracking-tight text-slate-900"
          >
            Organise ta vie <br />
            <span className="bg-gradient-to-r from-sky-500 via-sky-600 to-blue-950 bg-clip-text text-transparent">
              universitaire.
            </span>
          </motion.h1>

          <motion.p
            {...fadeInUp(0.16)}
            className="text-lg text-slate-600 leading-relaxed max-w-lg"
          >
            Emploi du temps, notifications officielles, mentorat entre étudiants — tout
            centralisé dans un seul endroit, accessible depuis ton téléphone.
          </motion.p>

          <motion.div {...fadeInUp(0.24)} className="flex flex-col sm:flex-row gap-3">
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 bg-blue-950 hover:bg-blue-900 text-white font-bold px-7 py-3.5 rounded-xl transition-colors shadow-lg shadow-blue-950/25"
              >
                Commencer gratuitement
                <ArrowRight className="w-4 h-4 text-sky-300" />
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <a
                href="#features"
                className="inline-flex items-center justify-center gap-2 bg-white border-2 border-slate-200 hover:border-sky-400 text-slate-800 hover:text-sky-700 font-bold px-7 py-3.5 rounded-xl transition-colors"
              >
                En savoir plus
              </a>
            </motion.div>
          </motion.div>

          <motion.div {...fadeInUp(0.32)} className="flex items-center gap-8 pt-6 border-t border-slate-200">
            {[
              { value: "500+", label: "Étudiants actifs" },
              { value: "50+", label: "Mentors" },
              { value: "24/7", label: "Disponible" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-2xl md:text-3xl font-black text-slate-900 tabular-nums">{stat.value}</div>
                <div className="text-[11px] text-slate-500 uppercase tracking-wider font-bold mt-0.5">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        <HeroMockup />
      </div>
    </section>
  );
}

function HeroMockup() {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, delay: 0.2, ease }}
      className="relative"
    >
      <motion.div
        animate={prefersReduced ? undefined : { y: [0, -10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="relative bg-white rounded-3xl border border-slate-200 shadow-2xl shadow-blue-950/10 p-5 md:p-6 space-y-3"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-950 flex items-center justify-center">
              <Calendar className="w-4 h-4 text-sky-300" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-slate-900 leading-tight">Mon emploi du temps</div>
              <div className="text-[10px] text-slate-500 font-semibold">RGL · Licence 2</div>
            </div>
          </div>
          <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md">Lundi</span>
        </div>

        <div className="space-y-2">
          {[
            { heure: "08:00", fin: "10:00", matiere: "Algorithmique", prof: "Dr. Kouassi", salle: "B204", color: "bg-blue-950" },
            { heure: "10:00", fin: "12:00", matiere: "Base de données", prof: "Dr. Mensah", salle: "A101", color: "bg-sky-500" },
            { heure: "14:00", fin: "16:00", matiere: "Réseau", prof: "Dr. Agboh", salle: "C302", color: "bg-sky-400" },
          ].map((cours, i) => (
            <motion.div
              key={cours.matiere}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.1, ease }}
              className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-sky-200 hover:bg-sky-50/40 transition-colors group"
            >
              <div className={`w-1.5 h-12 rounded-full ${cours.color} group-hover:scale-y-110 transition-transform`} />
              <div className="w-14 flex flex-col items-center flex-shrink-0">
                <span className="text-[11px] font-extrabold text-slate-900 tabular-nums">{cours.heure}</span>
                <span className="text-[9px] text-slate-400 font-bold">-</span>
                <span className="text-[11px] font-bold text-slate-600 tabular-nums">{cours.fin}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate">{cours.matiere}</div>
                <div className="text-[11px] text-slate-500 truncate">{cours.prof}</div>
              </div>
              <span className="text-[10px] font-bold bg-slate-900 text-white px-2 py-1 rounded-md">{cours.salle}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.1, ease }}
        className="absolute -bottom-6 -left-4 md:-left-10 bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-900/5 p-3.5 pr-4 max-w-[260px]"
      >
        <div className="flex items-start gap-3">
          <div className="relative w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
            <Bell className="w-4 h-4 text-amber-600" />
            <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500 border-2 border-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[11px] font-extrabold text-slate-900">Changement de salle</div>
            <div className="text-[11px] text-slate-600 mt-0.5">Algo passe en <span className="font-bold text-slate-900">B304</span></div>
            <div className="text-[9px] text-slate-400 mt-1 font-semibold">il y a 2 min</div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.3, ease }}
        className="absolute -top-4 -right-2 md:-right-6 bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-900/5 p-3 pr-4"
      >
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-blue-950 to-sky-700 flex items-center justify-center text-white text-xs font-black">
            MK
            <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-500 border-2 border-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-extrabold text-slate-900">Marie Koffi</span>
              <span className="text-[9px] font-bold bg-gradient-to-r from-amber-400 to-amber-500 text-amber-950 px-1.5 py-0.5 rounded-full">MENTOR</span>
            </div>
            <div className="text-[10px] text-slate-500 font-semibold">Python · Réseau</div>
            <div className="flex items-center gap-0.5 mt-0.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function TrustBar() {
  const items = [
    { icon: Zap, value: "Temps réel", desc: "Emploi du temps toujours à jour" },
    { icon: Smartphone, value: "100% Mobile", desc: "Accessible partout" },
    { icon: Shield, value: "Sécurisé", desc: "Tes données protégées" },
    { icon: Sparkles, value: "Made in Bénin", desc: "Pour les étudiants d'ici" },
  ];
  return (
    <section className="relative bg-blue-950 py-8 px-6 overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(40% 60% at 50% 50%, rgba(14,165,233,0.4), transparent 70%)",
        }}
      />
      <div className="relative max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
        {items.map(({ icon: Icon, value, desc }, i) => (
          <motion.div
            key={value}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ delay: i * 0.06, duration: 0.4, ease }}
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/25 flex items-center justify-center flex-shrink-0">
              <Icon className="w-4.5 h-4.5 text-sky-300" strokeWidth={2} />
            </div>
            <div>
              <div className="text-sm font-extrabold text-white">{value}</div>
              <div className="text-[11px] text-sky-200 font-medium">{desc}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function Features() {
  const features = [
    {
      icon: Calendar,
      title: "Emploi du temps",
      desc: "Ton planning, tes salles, tes professeurs — mis à jour en temps réel par l'administration.",
      premium: false,
    },
    {
      icon: Bell,
      title: "Notifications officielles",
      desc: "Changements de salle, absences, annonces importantes — directement de l'administration, sans WhatsApp.",
      premium: false,
    },
    {
      icon: Users,
      title: "Mentorat entre étudiants",
      desc: "Connecte-toi avec des anciens de ta filière. Conseils, méthodes, retours d'expérience.",
      premium: true,
    },
  ];

  return (
    <section id="features" className="py-24 md:py-32 px-6 bg-white">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease }}
          className="text-center mb-16 space-y-3"
        >
          <span className="inline-block text-xs font-bold text-sky-600 tracking-[0.2em] uppercase">
            Fonctionnalités
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
            Tout ce qu&apos;il te faut
          </h2>
          <p className="text-slate-600 max-w-xl mx-auto">
            Une seule plateforme pour centraliser ta vie universitaire à Pigier Bénin.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ delay: i * 0.08, duration: 0.5, ease }}
              whileHover={{ y: -4 }}
              className={`relative rounded-2xl p-7 overflow-hidden group ${
                f.premium
                  ? "bg-gradient-to-br from-blue-950 via-blue-900 to-sky-700 text-white shadow-xl shadow-blue-950/20"
                  : "bg-white border border-slate-200 hover:border-sky-200 hover:shadow-lg hover:shadow-sky-500/5 transition-colors"
              }`}
            >
              {f.premium && (
                <span className="inline-block text-[10px] font-black bg-gradient-to-r from-amber-400 to-amber-500 text-amber-950 px-2.5 py-1 rounded-full mb-5 uppercase tracking-wider shadow-sm shadow-amber-500/40">
                  Premium
                </span>
              )}
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-transform group-hover:scale-110 ${
                  f.premium ? "bg-sky-500/15 text-sky-300 border border-sky-400/20" : "bg-sky-50 text-sky-600"
                }`}
              >
                <f.icon className="w-6 h-6" strokeWidth={2} />
              </div>
              <h3 className={`text-xl font-extrabold mb-2 ${f.premium ? "text-white" : "text-slate-900"}`}>
                {f.title}
              </h3>
              <p className={`text-sm leading-relaxed ${f.premium ? "text-sky-100" : "text-slate-600"}`}>
                {f.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      step: "01",
      title: "Inscris-toi",
      desc: "Crée ton compte avec ta filière et ton niveau. C'est gratuit.",
    },
    {
      step: "02",
      title: "Consulte ton planning",
      desc: "Emploi du temps, salles, notifications — tout est là, en temps réel.",
    },
    {
      step: "03",
      title: "Passe Premium",
      desc: "Accède aux mentors, au chat, et aux notifications prioritaires.",
    },
  ];

  return (
    <section id="how" className="py-24 md:py-32 px-6 bg-slate-50">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease }}
          className="text-center mb-16 space-y-3"
        >
          <span className="inline-block text-xs font-bold text-sky-600 tracking-[0.2em] uppercase">
            Comment ça marche
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
            3 étapes simples
          </h2>
        </motion.div>

        <div className="relative grid md:grid-cols-3 gap-8">
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-8 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-sky-200 via-sky-400 to-sky-200"
          />
          {steps.map((item, i) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ delay: i * 0.12, duration: 0.5, ease }}
              className="relative flex flex-col items-center text-center px-6 bg-slate-50"
            >
              <div className="relative z-10 w-16 h-16 rounded-2xl bg-white border border-slate-200 shadow-md flex items-center justify-center mb-5">
                <span className="text-2xl font-black bg-gradient-to-br from-sky-500 to-blue-950 bg-clip-text text-transparent">
                  {item.step}
                </span>
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 mb-2">{item.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed max-w-xs">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function PremiumSection() {
  const perks = [
    "Accès complet aux mentors de ta filière",
    "Messagerie illimitée avec les mentors",
    "Notifications officielles prioritaires",
    "Badge Élève Premium sur ton profil",
  ];

  return (
    <section id="premium" className="py-24 md:py-32 px-6 bg-white">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease }}
          className="relative rounded-3xl overflow-hidden shadow-2xl shadow-blue-950/20"
        >
          <div className="grid md:grid-cols-2">
            <div className="relative bg-gradient-to-br from-blue-950 via-blue-900 to-sky-700 p-10 md:p-12 text-white overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute -top-24 -right-24 w-72 h-72 bg-sky-400/20 rounded-full blur-3xl"
              />
              <div className="relative space-y-6">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black bg-gradient-to-r from-amber-400 to-amber-500 text-amber-950 px-3 py-1 rounded-full uppercase tracking-wider shadow-md shadow-amber-500/30">
                  <Sparkles className="w-3 h-3" />
                  Élève Premium
                </span>
                <h2 className="text-3xl md:text-4xl font-extrabold leading-tight tracking-tight">
                  Débloque tout le potentiel d&apos;UniFlow
                </h2>
                <div className="space-y-3">
                  {perks.map((item) => (
                    <div key={item} className="flex items-center gap-3 text-sm">
                      <div className="w-6 h-6 rounded-full bg-sky-400/20 border border-sky-300/40 flex items-center justify-center flex-shrink-0">
                        <Check className="w-3.5 h-3.5 text-sky-200" strokeWidth={3} />
                      </div>
                      <span className="text-sky-50">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white p-10 md:p-12 flex flex-col items-center justify-center text-center">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Abonnement annuel
              </div>
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-5xl md:text-6xl font-black text-slate-900 tabular-nums">5 000</span>
                <span className="text-base font-bold text-slate-600">FCFA</span>
              </div>
              <div className="text-xs text-slate-500 font-medium mb-8">
                soit ~417 FCFA / mois · via Mobile Money
              </div>

              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="w-full">
                <Link
                  href="/register"
                  className="block w-full bg-sky-500 hover:bg-sky-600 text-white font-extrabold py-3.5 rounded-xl text-center transition-colors shadow-lg shadow-sky-500/30"
                >
                  Devenir Premium
                </Link>
              </motion.div>

              <div className="flex items-center gap-3 mt-6 text-[11px] font-semibold text-slate-500">
                <span>MTN MoMo</span>
                <span className="w-px h-3 bg-slate-300" />
                <span>Moov Money</span>
                <span className="w-px h-3 bg-slate-300" />
                <span>Orange Money</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="py-24 px-6 bg-slate-50">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, ease }}
        className="relative max-w-4xl mx-auto rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-sky-700 p-10 md:p-16 text-center text-white overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="absolute -top-32 -right-32 w-96 h-96 bg-sky-400/20 rounded-full blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-32 -left-20 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl"
        />
        <div className="relative space-y-6 max-w-xl mx-auto">
          <div className="inline-flex w-14 h-14 rounded-2xl bg-sky-500/20 border border-sky-400/30 items-center justify-center">
            <MessageCircle className="w-6 h-6 text-sky-300" />
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
            Prêt à simplifier ta vie étudiante ?
          </h2>
          <p className="text-sky-100/90 leading-relaxed">
            Rejoins les {`500+ `}étudiants de Pigier Bénin qui utilisent déjà UniFlow chaque jour.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 bg-white hover:bg-slate-100 text-blue-950 font-extrabold px-7 py-3.5 rounded-xl transition-colors shadow-lg"
              >
                Créer mon compte
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold px-7 py-3.5 rounded-xl transition-colors backdrop-blur-sm"
              >
                J&apos;ai déjà un compte
              </Link>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-blue-950 pt-14 pb-8 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-3 gap-8 pb-10 border-b border-white/10">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center">
                <span className="text-white font-black text-sm">U</span>
              </div>
              <span className="text-lg font-extrabold text-white">UniFlow</span>
            </div>
            <p className="text-sm text-sky-200/80 leading-relaxed max-w-xs">
              La plateforme étudiante officielle de Pigier Bénin. Emploi du temps, mentorat et
              notifications réunis.
            </p>
          </div>

          <div>
            <div className="text-xs font-bold text-white uppercase tracking-wider mb-4">Produit</div>
            <ul className="space-y-2 text-sm text-sky-200/80">
              <li><a href="#features" className="hover:text-white transition-colors">Fonctionnalités</a></li>
              <li><a href="#premium" className="hover:text-white transition-colors">Premium</a></li>
              <li><a href="#how" className="hover:text-white transition-colors">Comment ça marche</a></li>
            </ul>
          </div>

          <div>
            <div className="text-xs font-bold text-white uppercase tracking-wider mb-4">Compte</div>
            <ul className="space-y-2 text-sm text-sky-200/80">
              <li><Link href="/login" className="hover:text-white transition-colors">Se connecter</Link></li>
              <li><Link href="/register" className="hover:text-white transition-colors">Créer un compte</Link></li>
              <li><Link href="/forgot-password" className="hover:text-white transition-colors">Mot de passe oublié</Link></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-6">
          <p className="text-xs text-sky-200/60">
            © {new Date().getFullYear()} UniFlow · Conçu avec ❤️ à Pigier Bénin.
          </p>
          <p className="text-xs text-sky-200/60 font-semibold">À Pigier Bénin, nous sommes une famille.</p>
        </div>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <main className="min-h-dvh bg-white text-slate-900 overflow-hidden">
      <Navbar />
      <HeroScene />
      <Hero />
      <TrustBar />
      <Features />
      <HowItWorks />
      <PremiumSection />
      <FinalCTA />
      <Footer />
    </main>
  );
}
