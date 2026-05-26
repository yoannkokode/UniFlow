"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Info,
  AlertTriangle,
  UserX,
  Megaphone,
  Siren,
  ChevronDown,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuth, logout } from "@/lib/auth";
import {
  NavBar,
  STUDENT_NAV,
  Card,
  Badge,
  PageHeader,
  SkeletonScreen,
  Skeleton,
} from "@/components/ui";

const ease = [0.25, 0.1, 0.25, 1] as const;

type Notif = {
  id: string;
  titre: string;
  contenu: string;
  type: string;
  filiere?: string;
  niveau?: string;
  createdAt: string;
  read?: boolean;
};
type UserNotification = { id: string; read: boolean; notification: Notif };

type TypeConfig = {
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  bg: string;
  fg: string;
  ring: string;
  border: string;
};

const typeConfigs: Record<string, TypeConfig> = {
  INFORMATION: {
    label: "Information",
    icon: Info,
    bg: "bg-sky-50",
    fg: "text-sky-700",
    ring: "ring-sky-200",
    border: "border-sky-200",
  },
  CHANGEMENT_SALLE: {
    label: "Changement de salle",
    icon: AlertTriangle,
    bg: "bg-amber-50",
    fg: "text-amber-700",
    ring: "ring-amber-200",
    border: "border-amber-200",
  },
  ABSENCE: {
    label: "Absence",
    icon: UserX,
    bg: "bg-rose-50",
    fg: "text-rose-700",
    ring: "ring-rose-200",
    border: "border-rose-200",
  },
  ANNONCE: {
    label: "Annonce",
    icon: Megaphone,
    bg: "bg-blue-50",
    fg: "text-blue-700",
    ring: "ring-blue-200",
    border: "border-blue-200",
  },
  URGENT: {
    label: "Urgent",
    icon: Siren,
    bg: "bg-red-50",
    fg: "text-red-800",
    ring: "ring-red-300",
    border: "border-red-300",
  },
};

function getTypeConfig(type: string): TypeConfig {
  return (
    typeConfigs[type] || {
      label: type,
      icon: Info,
      bg: "bg-slate-50",
      fg: "text-slate-700",
      ring: "ring-slate-200",
      border: "border-slate-200",
    }
  );
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  const today = new Date();
  const isToday = d.toDateString() === today.toDateString();
  if (isToday) {
    return (
      "Aujourd'hui · " +
      d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
    );
  }
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) {
    return (
      "Hier · " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
    );
  }
  return d.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function NotificationsPage() {
  const { user, loading: authLoading } = useAuth();
  const [notifications, setNotifications] = useState<Notif[]>([]);
  const [infos, setInfos] = useState<Notif[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const [notifsRes, infosRes] = await Promise.all([
          api.get<UserNotification[]>("/notifications"),
          api.get<Notif[]>("/notifications/infos"),
        ]);
        if (notifsRes.data) {
          setNotifications(notifsRes.data.map((un) => ({ ...un.notification, read: un.read })));
        }
        if (infosRes.data) setInfos(infosRes.data);
      } catch {
        // erreurs auth gerees par useAuth
      }
      setLoading(false);
    })();
  }, [user]);

  const handleLogout = async () => {
    await logout();
    window.location.href = "/login";
  };

  const allNotifs = useMemo(() => {
    const all = [...notifications];
    infos.forEach((info) => {
      if (!all.find((n) => n.id === info.id)) all.push(info);
    });
    all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return all;
  }, [notifications, infos]);

  const types = useMemo(() => Array.from(new Set(allNotifs.map((n) => n.type))), [allNotifs]);

  const filtered = filter === "ALL" ? allNotifs : allNotifs.filter((n) => n.type === filter);

  const toggleExpand = (id: string) =>
    setExpandedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  if (authLoading || !user) return <SkeletonScreen />;

  return (
    <main className="min-h-dvh bg-slate-50">
      <NavBar variant="student" items={STUDENT_NAV} user={user} onLogout={handleLogout} />

      <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 space-y-6">
        <PageHeader
          eyebrow={
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 tracking-wider uppercase">
              <Bell className="w-3.5 h-3.5" />
              Feed officiel
            </span>
          }
          title="Notifications"
          description={
            allNotifs.length > 0
              ? `${allNotifs.length} notification${allNotifs.length > 1 ? "s" : ""} pour ${user.filiere || ""} ${user.niveau || ""}`
              : "Toutes les annonces officielles de l'administration apparaissent ici."
          }
        />

        {types.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto -mx-1 px-1 pb-1">
            <FilterPill
              active={filter === "ALL"}
              onClick={() => setFilter("ALL")}
              count={allNotifs.length}
            >
              Toutes
            </FilterPill>
            {types.map((type) => {
              const config = getTypeConfig(type);
              const count = allNotifs.filter((n) => n.type === type).length;
              const Icon = config.icon;
              return (
                <FilterPill
                  key={type}
                  active={filter === type}
                  onClick={() => setFilter(type)}
                  count={count}
                  icon={<Icon className="w-3.5 h-3.5" />}
                >
                  {config.label}
                </FilterPill>
              );
            })}
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-2xl p-5 flex gap-4">
                <Skeleton className="w-10 h-10 rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-2.5">
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-2.5 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState hasFilter={filter !== "ALL"} />
        ) : (
          <motion.div layout className="space-y-3">
            <AnimatePresence initial={false} mode="popLayout">
              {filtered.map((notif, i) => (
                <NotifCard
                  key={notif.id}
                  notif={notif}
                  index={i}
                  expanded={expandedIds.includes(notif.id)}
                  onToggle={() => toggleExpand(notif.id)}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </main>
  );
}

function FilterPill({
  active,
  onClick,
  count,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  count: number;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
        active
          ? "text-white"
          : "bg-white border border-slate-200 text-slate-700 hover:border-slate-300"
      }`}
    >
      {active && (
        <motion.span
          layoutId="notif-filter"
          className="absolute inset-0 rounded-full bg-blue-950 -z-10"
          transition={{ type: "spring", stiffness: 400, damping: 32 }}
        />
      )}
      {icon}
      {children}
      <span
        className={`text-[10px] rounded-full font-black w-5 h-5 flex items-center justify-center ${
          active ? "bg-sky-400 text-blue-950" : "bg-slate-100 text-slate-700"
        }`}
      >
        {count}
      </span>
    </button>
  );
}

function EmptyState({ hasFilter }: { hasFilter: boolean }) {
  return (
    <Card className="py-16 text-center">
      <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-slate-100 flex items-center justify-center">
        <Bell className="w-7 h-7 text-slate-400" />
      </div>
      <h3 className="text-base font-extrabold text-slate-900">
        {hasFilter ? "Rien de ce type" : "Aucune notification"}
      </h3>
      <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
        {hasFilter
          ? "Change de filtre pour voir d'autres types de notifications."
          : "Tu verras ici toutes les annonces officielles de l'administration."}
      </p>
    </Card>
  );
}

function NotifCard({
  notif,
  index,
  expanded,
  onToggle,
}: {
  notif: Notif;
  index: number;
  expanded: boolean;
  onToggle: () => void;
}) {
  const config = getTypeConfig(notif.type);
  const Icon = config.icon;
  const isLong = notif.contenu && notif.contenu.length > 200;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ delay: Math.min(index * 0.03, 0.25), duration: 0.3, ease }}
      className={`bg-white rounded-2xl border shadow-sm hover:shadow-md transition-shadow overflow-hidden ${config.border}`}
    >
      <div className="flex items-start gap-4 p-5">
        <div
          className={`w-10 h-10 rounded-xl ${config.bg} ${config.fg} flex items-center justify-center flex-shrink-0 ring-1 ${config.ring}`}
          aria-hidden="true"
        >
          <Icon className="w-5 h-5" strokeWidth={2} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-2 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${config.bg} ${config.fg}`}>
                {config.label}
              </span>
              {notif.filiere && <Badge tone="blue" size="xs">{notif.filiere}</Badge>}
              {notif.niveau && <Badge tone="purple" size="xs">{notif.niveau}</Badge>}
              {!notif.filiere && !notif.niveau && <Badge tone="green" size="xs">Tous</Badge>}
            </div>
            <span className="text-[10px] text-slate-500 font-bold tabular-nums flex-shrink-0">
              {formatDate(notif.createdAt)}
            </span>
          </div>

          <h3 className="text-base font-extrabold text-slate-900 leading-tight mb-1.5">
            {notif.titre}
          </h3>

          <motion.p
            layout
            className={`text-sm text-slate-700 leading-relaxed whitespace-pre-wrap ${
              !expanded && isLong ? "line-clamp-3" : ""
            }`}
          >
            {notif.contenu}
          </motion.p>

          {isLong && (
            <button
              type="button"
              onClick={onToggle}
              className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:text-sky-700 transition-colors"
            >
              {expanded ? "Voir moins" : "Voir plus"}
              <motion.span animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
                <ChevronDown className="w-3.5 h-3.5" />
              </motion.span>
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
