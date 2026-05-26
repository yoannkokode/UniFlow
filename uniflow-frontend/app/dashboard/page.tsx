"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  Calendar,
  MapPin,
  Sparkles,
  Bell,
  Users,
  MessageCircle,
  ArrowRight,
  Share2,
  GraduationCap,
  BookOpen,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuth, logout } from "@/lib/auth";
import {
  NavBar,
  STUDENT_NAV,
  Card,
  Badge,
  SkeletonScreen,
  Skeleton,
} from "@/components/ui";

const days = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
const ease = [0.25, 0.1, 0.25, 1] as const;

type Schedule = {
  id: string;
  jour: string;
  heureDebut: string;
  heureFin: string;
  matiere: string;
  professeur: string;
  room?: { nom: string } | null;
};

type Info = {
  id: string;
  titre: string;
  contenu: string;
  type?: string;
  createdAt: string;
};
type UserNotification = { notification?: Info };

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [infos, setInfos] = useState<Info[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeDay, setActiveDay] = useState("Lundi");
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!user) return;

    const today = new Date().toLocaleDateString("fr-FR", { weekday: "long" });
    const capitalized = today.charAt(0).toUpperCase() + today.slice(1);
    if (days.includes(capitalized)) setActiveDay(capitalized);

    (async () => {
      try {
        const qs = "?filiere=" + encodeURIComponent(user.filiere || "") + "&niveau=" + encodeURIComponent(user.niveau || "");
        const [scheduleRes, infosRes, notifsRes] = await Promise.all([
          api.get<Schedule[]>("/schedules" + qs),
          api.get<Info[]>("/notifications/infos"),
          api.get<UserNotification[]>("/notifications"),
        ]);
        if (scheduleRes.data) setSchedules(scheduleRes.data);
        const all: Info[] = [];
        if (infosRes.data) all.push(...infosRes.data);
        if (notifsRes.data) {
          for (const un of notifsRes.data) {
            if (un.notification && !all.find((i) => i.id === un.notification!.id)) {
              all.push(un.notification);
            }
          }
        }
        all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setInfos(all);
      } catch {
        // erreurs d auth gerees par useAuth
      }
      setLoading(false);
    })();
  }, [user]);

  const handleLogout = async () => {
    await logout();
    window.location.href = "/login";
  };

  const greeting = () => {
    const h = currentTime.getHours();
    if (h < 12) return "Bonjour";
    if (h < 18) return "Bon après-midi";
    return "Bonsoir";
  };

  const filteredSchedules = schedules.filter((s) => s.jour === activeDay);
  const todaysDay = new Date().toLocaleDateString("fr-FR", { weekday: "long" });
  const todayCap = todaysDay.charAt(0).toUpperCase() + todaysDay.slice(1);
  const todaySchedules = schedules.filter((s) => s.jour === todayCap);

  if (authLoading || !user) return <SkeletonScreen />;

  return (
    <main className="min-h-dvh bg-slate-50">
      <NavBar variant="student" items={STUDENT_NAV} user={user} onLogout={handleLogout} />

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-6">
        <HeroWelcome
          name={user.name}
          filiere={user.filiere || ""}
          niveau={user.niveau || ""}
          greeting={greeting()}
          currentTime={currentTime}
          coursToday={todaySchedules.length}
          infosCount={infos.length}
          weekCount={schedules.length}
        />

        <div className="grid lg:grid-cols-[1fr_380px] gap-6">
          <ScheduleCard
            schedules={schedules}
            filtered={filteredSchedules}
            activeDay={activeDay}
            setActiveDay={setActiveDay}
            filiere={user.filiere || ""}
            niveau={user.niveau || ""}
            loading={loading}
          />

          <div className="space-y-6">
            <InfosCard infos={infos} loading={loading} />
            <QuickAccessCard
              isPremium={!!user.isPremium}
              niveau={user.niveau || ""}
            />
            <ShareCard />
          </div>
        </div>
      </div>
    </main>
  );
}

function HeroWelcome(props: {
  name: string;
  filiere: string;
  niveau: string;
  greeting: string;
  currentTime: Date;
  coursToday: number;
  infosCount: number;
  weekCount: number;
}) {
  const firstName = props.name.split(" ")[0];
  const dateStr = props.currentTime.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const timeStr = props.currentTime.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-sky-700 p-7 md:p-9 text-white"
    >
      <div
        aria-hidden="true"
        className="absolute -top-32 -right-24 w-[26rem] h-[26rem] bg-sky-400/15 rounded-full blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-32 -left-20 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl"
      />

      <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 rounded-full px-3 py-1">
            <GraduationCap className="w-3.5 h-3.5 text-sky-200" />
            <span className="text-[11px] font-bold tracking-wider uppercase text-sky-100">
              {props.filiere} · {props.niveau}
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
            {props.greeting},{" "}
            <span className="bg-gradient-to-r from-sky-200 to-white bg-clip-text text-transparent">
              {firstName}
            </span>
          </h1>
          <p className="text-sm text-sky-100/90 font-medium capitalize">
            {dateStr} · <span className="tabular-nums">{timeStr}</span>
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <HeroStat label="Aujourd'hui" value={props.coursToday} />
          <HeroStat label="Infos" value={props.infosCount} />
          <HeroStat label="Semaine" value={props.weekCount} />
        </div>
      </div>
    </motion.div>
  );
}

function HeroStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-4 py-3 text-center min-w-[82px]">
      <div className="text-2xl md:text-3xl font-black text-white tabular-nums">{value}</div>
      <div className="text-[10px] font-bold uppercase tracking-wider text-sky-100 mt-0.5">{label}</div>
    </div>
  );
}

function ScheduleCard(props: {
  schedules: Schedule[];
  filtered: Schedule[];
  activeDay: string;
  setActiveDay: (d: string) => void;
  filiere: string;
  niveau: string;
  loading: boolean;
}) {
  return (
    <Card delay={0.1} className="overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
            <h2 className="text-base font-extrabold text-slate-900">Emploi du temps</h2>
          </div>
          <Badge tone="sky" size="sm">{props.filiere} {props.niveau}</Badge>
        </div>

        <div className="flex gap-1 overflow-x-auto pb-1 -mx-1 px-1">
          {days.map((day) => {
            const count = props.schedules.filter((s) => s.jour === day).length;
            const active = props.activeDay === day;
            return (
              <button
                key={day}
                type="button"
                onClick={() => props.setActiveDay(day)}
                className={`relative flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
                  active ? "text-white" : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="day-pill"
                    className="absolute inset-0 rounded-xl bg-blue-950 -z-10"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                {day.slice(0, 3)}
                {count > 0 && (
                  <span
                    className={`text-[10px] rounded-full font-black w-5 h-5 flex items-center justify-center ${
                      active ? "bg-sky-400 text-blue-950" : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-6 py-6">
        {props.loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="w-1.5 h-14 rounded-full" />
                <Skeleton className="w-16 h-14 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-3/5" />
                  <Skeleton className="h-2.5 w-2/5" />
                </div>
                <Skeleton className="w-16 h-9 rounded-lg" />
              </div>
            ))}
          </div>
        ) : props.filtered.length === 0 ? (
          <EmptyDay day={props.activeDay} />
        ) : (
          <div className="space-y-3">
            <AnimatePresence initial={false} mode="popLayout">
              {props.filtered.map((cours, i) => (
                <motion.div
                  key={cours.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ delay: i * 0.04, duration: 0.3, ease }}
                  className="flex items-center gap-4 p-3.5 rounded-2xl border border-slate-200 hover:border-sky-300 hover:bg-sky-50/40 transition-colors group"
                >
                  <div className="w-1.5 h-14 rounded-full bg-gradient-to-b from-sky-400 to-sky-500 group-hover:scale-y-110 transition-transform" />

                  <div className="w-16 h-14 rounded-xl bg-slate-100 flex flex-col items-center justify-center flex-shrink-0 group-hover:bg-white group-hover:shadow-sm transition-all">
                    <span className="text-xs font-black text-slate-900 tabular-nums">{cours.heureDebut}</span>
                    <span className="text-[9px] text-slate-400 font-bold">-</span>
                    <span className="text-xs font-bold text-slate-600 tabular-nums">{cours.heureFin}</span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-extrabold text-slate-900 truncate">{cours.matiere}</div>
                    <div className="text-xs text-slate-500 truncate font-medium mt-0.5">{cours.professeur}</div>
                  </div>

                  <div className="flex items-center gap-1.5 bg-blue-950 text-white px-3 py-2 rounded-xl flex-shrink-0">
                    <MapPin className="w-3.5 h-3.5 text-sky-300" />
                    <span className="text-xs font-bold">{cours.room?.nom || "TBD"}</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </Card>
  );
}

function EmptyDay({ day }: { day: string }) {
  return (
    <div className="text-center py-12">
      <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-slate-100 flex items-center justify-center">
        <Calendar className="w-6 h-6 text-slate-400" />
      </div>
      <p className="text-base font-bold text-slate-900">Pas de cours {day.toLowerCase()}</p>
      <p className="text-sm text-slate-500 mt-1">Profite de ton jour libre !</p>
    </div>
  );
}

function InfosCard({ infos, loading }: { infos: Info[]; loading: boolean }) {
  return (
    <Card delay={0.2} className="overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <Bell className="w-4 h-4" />
          </div>
          <h2 className="text-base font-extrabold text-slate-900">Informations</h2>
        </div>
        {infos.length > 0 && (
          <span className="w-6 h-6 rounded-full bg-sky-500 text-white text-xs font-black flex items-center justify-center">
            {infos.length}
          </span>
        )}
      </div>

      <div className="p-4 space-y-2 max-h-[26rem] overflow-y-auto">
        {loading ? (
          [0, 1].map((i) => (
            <div key={i} className="p-3 rounded-xl bg-slate-50 space-y-2">
              <Skeleton className="h-3 w-2/3" />
              <Skeleton className="h-2.5 w-full" />
            </div>
          ))
        ) : infos.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-6">Aucune information pour le moment.</p>
        ) : (
          <>
            {infos.slice(0, 5).map((info, i) => (
              <motion.div
                key={info.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.05, duration: 0.3, ease }}
                className="p-3 rounded-xl bg-gradient-to-br from-sky-50 to-white border border-sky-100 hover:border-sky-300 transition-colors"
              >
                <div className="text-sm font-extrabold text-slate-900 leading-tight">{info.titre}</div>
                <div className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">{info.contenu}</div>
                <div className="text-[10px] text-slate-500 mt-2 font-semibold uppercase tracking-wider">
                  {new Date(info.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                </div>
              </motion.div>
            ))}
            {infos.length > 5 && (
              <Link
                href="/notifications"
                className="flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold text-sky-600 hover:text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-xl transition-colors"
              >
                Voir toutes les notifications
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </>
        )}
      </div>
    </Card>
  );
}

function QuickAccessCard({ isPremium, niveau }: { isPremium: boolean; niveau: string }) {
  if (isPremium) {
    const links = [
      { href: "/mentors", label: "Trouver un mentor", desc: "Parcourir les profils", icon: Users },
      { href: "/chat", label: "Mes discussions", desc: "Messages en cours", icon: MessageCircle },
      { href: "/notifications", label: "Notifications", desc: "Alertes et rappels", icon: Bell },
    ];
    return (
      <Card delay={0.3} className="p-5">
        <h2 className="text-base font-extrabold text-slate-900 mb-4">Accès rapide</h2>
        <div className="space-y-2">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="group flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 transition-colors"
            >
              <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 text-sky-600 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                <l.icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-slate-900">{l.label}</div>
                <div className="text-xs text-slate-500">{l.desc}</div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-600 group-hover:translate-x-0.5 transition-all" />
            </Link>
          ))}
        </div>
      </Card>
    );
  }

  if (niveau === "L3") {
    return (
      <div className="space-y-3">
        <Card delay={0.3} variant="gradient" className="p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-300/30 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-sky-200" />
            </div>
            <h3 className="text-base font-extrabold text-white">Devenir mentor</h3>
          </div>
          <p className="text-sm text-sky-100/90 mb-4 leading-relaxed">
            Aide les autres étudiants et gagne le badge Premium automatiquement.
          </p>
          <Link
            href="/mentors/apply"
            className="inline-flex items-center gap-1.5 text-sm font-bold bg-white hover:bg-slate-100 text-blue-950 px-4 py-2 rounded-lg transition-colors"
          >
            Postuler <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </Card>
        <Link
          href="/premium"
          className="block p-4 rounded-2xl bg-white hover:bg-sky-50 border border-slate-200 hover:border-sky-300 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Badge tone="premium" size="xs"><Sparkles className="w-3 h-3 mr-0.5" />Premium</Badge>
          </div>
          <div className="text-sm font-bold text-slate-900 mt-2">Passer Premium</div>
          <div className="text-xs text-slate-500 mt-0.5">Débloque mentors + chat en illimité.</div>
        </Link>
      </div>
    );
  }

  return (
    <Card delay={0.3} variant="gradient" className="p-6">
      <div className="space-y-4">
        <div className="inline-flex items-center gap-1.5 text-[10px] font-black bg-gradient-to-r from-amber-400 to-amber-500 text-amber-950 px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm shadow-amber-500/30">
          <Sparkles className="w-3 h-3" />
          Premium
        </div>
        <h3 className="text-xl font-extrabold text-white leading-tight">Passe au niveau supérieur</h3>
        <p className="text-sm text-sky-100/90 leading-relaxed">
          Mentors, chat illimité et notifications prioritaires.
        </p>
        <Link
          href="/premium"
          className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-100 text-blue-950 font-extrabold px-4 py-2.5 rounded-lg transition-colors text-sm"
        >
          Devenir Premium <ArrowRight className="w-4 h-4" />
        </Link>
        <div className="text-xs text-sky-200 font-bold pt-1">5 000 FCFA/an</div>
      </div>
    </Card>
  );
}

function ShareCard() {
  const href =
    "https://wa.me/?text=" +
    encodeURIComponent("Rejoins UniFlow, la plateforme étudiante de Pigier Bénin !");
  return (
    <motion.a
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.4, ease }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-4 shadow-lg shadow-green-500/20 text-white"
    >
      <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center flex-shrink-0">
        <Share2 className="w-5 h-5" />
      </div>
      <div className="flex-1">
        <div className="text-sm font-extrabold">Invite tes camarades</div>
        <div className="text-xs text-green-50 font-medium">Partage UniFlow sur WhatsApp</div>
      </div>
      <BookOpen className="w-4 h-4 text-white/60" />
    </motion.a>
  );
}
