"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Users,
  Calendar,
  Bell,
  Building2,
  TrendingUp,
  Wallet,
  MessageCircle,
  GraduationCap,
  ArrowRight,
  Send,
  FolderKanban,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuth, logout } from "@/lib/auth";
import {
  NavBar,
  ADMIN_NAV,
  Card,
  StatCard,
  PageHeader,
  Badge,
  SkeletonScreen,
  Skeleton,
} from "@/components/ui";

type AdminStats = {
  users?: { total?: number; premium?: number; students?: number; mentors?: number };
  content?: { schedules?: number; rooms?: number; notifications?: number; activeMentors?: number };
  engagement?: { conversations?: number; messages?: number; notificationsRead?: number };
  revenue?: { totalPayments?: number; totalAmount?: number };
};

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    if (user.role !== "ADMIN") {
      window.location.href = "/dashboard";
      return;
    }
    (async () => {
      try {
        const res = await api.get<AdminStats>("/admin/stats");
        if (res.data) setStats(res.data);
      } catch {
        // silent
      }
      setLoading(false);
    })();
  }, [user]);

  const handleLogout = async () => {
    await logout();
    window.location.href = "/login";
  };

  if (authLoading || !user) return <SkeletonScreen />;

  return (
    <main className="min-h-dvh bg-slate-50">
      <NavBar variant="admin" items={ADMIN_NAV} user={user} onLogout={handleLogout} />

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-8">
        <PageHeader
          eyebrow={
            <Badge tone="premium" size="sm">Panneau d&apos;administration</Badge>
          }
          title={`Bienvenue, ${user.name.split(" ")[0]}`}
          description="Voici un aperçu de l'activité d'UniFlow en temps réel."
        />

        <section>
          <SectionTitle icon={Users} title="Utilisateurs" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {loading ? (
              <StatsSkeleton n={4} />
            ) : (
              <>
                <StatCard label="Total" value={stats?.users?.total ?? 0} tone="blue" icon={<Users />} delay={0.05} />
                <StatCard label="Étudiants" value={stats?.users?.students ?? 0} tone="sky" icon={<GraduationCap />} delay={0.1} />
                <StatCard label="Mentors" value={stats?.users?.mentors ?? 0} tone="purple" icon={<Users />} delay={0.15} />
                <StatCard label="Premium" value={stats?.users?.premium ?? 0} tone="amber" icon={<TrendingUp />} delay={0.2} />
              </>
            )}
          </div>
        </section>

        <section>
          <SectionTitle icon={FolderKanban} title="Contenu" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {loading ? (
              <StatsSkeleton n={4} />
            ) : (
              <>
                <StatCard label="Cours" value={stats?.content?.schedules ?? 0} icon={<Calendar />} delay={0.05} />
                <StatCard label="Salles" value={stats?.content?.rooms ?? 0} icon={<Building2 />} delay={0.1} />
                <StatCard label="Notifications" value={stats?.content?.notifications ?? 0} icon={<Bell />} delay={0.15} />
                <StatCard label="Mentors actifs" value={stats?.content?.activeMentors ?? 0} icon={<Users />} delay={0.2} />
              </>
            )}
          </div>
        </section>

        <div className="grid lg:grid-cols-2 gap-6">
          <section>
            <SectionTitle icon={MessageCircle} title="Engagement" />
            <Card className="p-6 space-y-4">
              {loading ? (
                <StatsSkeleton n={3} />
              ) : (
                <>
                  <EngagementRow label="Conversations" value={stats?.engagement?.conversations ?? 0} />
                  <EngagementRow label="Messages envoyés" value={stats?.engagement?.messages ?? 0} />
                  <EngagementRow label="Notifications lues" value={stats?.engagement?.notificationsRead ?? 0} />
                </>
              )}
            </Card>
          </section>

          <section>
            <SectionTitle icon={Wallet} title="Revenus" />
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
              className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 p-6 text-amber-950 shadow-md shadow-amber-500/25"
            >
              <div
                aria-hidden="true"
                className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-amber-300/40 blur-2xl"
              />
              <div className="relative">
                <div className="text-[11px] font-black uppercase tracking-wider mb-2">Total encaissé</div>
                <div className="text-4xl md:text-5xl font-black tabular-nums">
                  {loading ? "..." : (stats?.revenue?.totalAmount ?? 0).toLocaleString("fr-FR")}
                </div>
                <div className="text-xs font-bold mt-1">FCFA</div>
                <div className="mt-4 text-sm font-bold flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  {loading ? "..." : stats?.revenue?.totalPayments ?? 0} paiement
                  {(stats?.revenue?.totalPayments ?? 0) > 1 ? "s" : ""} réussi
                  {(stats?.revenue?.totalPayments ?? 0) > 1 ? "s" : ""}
                </div>
              </div>
            </motion.div>
          </section>
        </div>

        <section>
          <SectionTitle icon={ArrowRight} title="Actions rapides" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { href: "/admin/notifications", label: "Envoyer une notification", desc: "Informer les étudiants", icon: Send },
              { href: "/admin/mentors", label: "Candidatures mentors", desc: "Valider les nouveaux mentors", icon: GraduationCap },
              { href: "/admin/schedules", label: "Emploi du temps", desc: "Ajouter ou modifier des cours", icon: Calendar },
              { href: "/admin/rooms", label: "Gérer les salles", desc: "Créer ou modifier des salles", icon: Building2 },
            ].map((a, i) => (
              <motion.div
                key={a.href}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
              >
                <Link
                  href={a.href}
                  className="group block bg-white rounded-2xl border border-slate-200 hover:border-sky-300 hover:shadow-lg hover:shadow-sky-500/5 transition-colors p-5 h-full"
                >
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <a.icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 mb-1">{a.label}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{a.desc}</p>
                  <div className="mt-3 flex items-center gap-1 text-xs font-bold text-sky-600 group-hover:translate-x-0.5 transition-transform">
                    Accéder <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function SectionTitle({
  icon: Icon,
  title,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
}) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
        <Icon className="w-4 h-4" />
      </div>
      <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">{title}</h2>
    </div>
  );
}

function EngagementRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm font-bold text-slate-700">{label}</span>
      <span className="text-2xl font-black text-slate-900 tabular-nums">{value.toLocaleString("fr-FR")}</span>
    </div>
  );
}

function StatsSkeleton({ n }: { n: number }) {
  return (
    <>
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-3 w-2/3" />
        </div>
      ))}
    </>
  );
}
