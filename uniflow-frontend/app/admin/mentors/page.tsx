"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronDown,
  Check,
  X,
  Sparkles,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useAuth, logout } from "@/lib/auth";
import {
  NavBar,
  ADMIN_NAV,
  Card,
  Button,
  Textarea,
  Badge,
  PageHeader,
  StatCard,
  SkeletonScreen,
  useToast,
} from "@/components/ui";

const ease = [0.25, 0.1, 0.25, 1] as const;

type MentorApplication = {
  id: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  bio: string;
  competences?: string;
  disponibilite: string;
  experience?: string;
  message?: string;
  adminComment?: string;
  createdAt: string;
  user: { id: string; name: string; email: string; filiere?: string; niveau?: string };
};

function parseCompetences(raw?: string): string[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

type FilterType = "ALL" | "PENDING" | "ACCEPTED" | "REJECTED";

export default function AdminMentorsPage() {
  const { user, loading: authLoading } = useAuth();
  const { success, error: toastError } = useToast();
  const [apps, setApps] = useState<MentorApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>("PENDING");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [adminComment, setAdminComment] = useState("");
  const [processing, setProcessing] = useState(false);

  const fetchApps = useCallback(async () => {
    try {
      const res = await api.get<MentorApplication[]>("/mentors/applications");
      if (res.data) setApps(res.data);
    } catch {
      // silent
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!user) return;
    if (user.role !== "ADMIN") {
      window.location.href = "/dashboard";
      return;
    }
    fetchApps();
  }, [user, fetchApps]);

  const handleLogout = async () => {
    await logout();
    window.location.href = "/login";
  };

  const handleAccept = async (app: MentorApplication) => {
    if (processing) return;
    if (!confirm(`Accepter ${app.user.name} comme mentor ? Il deviendra Premium automatiquement.`)) return;
    setProcessing(true);
    try {
      await api.put("/mentors/applications/" + app.id + "/accept", { adminComment: adminComment || null });
      success("Candidature acceptée", `${app.user.name} est désormais mentor.`);
      setExpandedId(null);
      setAdminComment("");
      fetchApps();
    } catch (err) {
      toastError("Erreur", err instanceof ApiError ? err.message : "Action impossible.");
    }
    setProcessing(false);
  };

  const handleReject = async (app: MentorApplication) => {
    if (processing) return;
    if (!adminComment.trim()) {
      toastError("Commentaire requis", "Explique pourquoi tu refuses (visible par le candidat).");
      return;
    }
    if (!confirm(`Refuser la candidature de ${app.user.name} ?`)) return;
    setProcessing(true);
    try {
      await api.put("/mentors/applications/" + app.id + "/reject", { adminComment });
      success("Candidature refusée");
      setExpandedId(null);
      setAdminComment("");
      fetchApps();
    } catch (err) {
      toastError("Erreur", err instanceof ApiError ? err.message : "Action impossible.");
    }
    setProcessing(false);
  };

  const filtered = filter === "ALL" ? apps : apps.filter((a) => a.status === filter);

  const stats = useMemo(
    () => ({
      pending: apps.filter((a) => a.status === "PENDING").length,
      accepted: apps.filter((a) => a.status === "ACCEPTED").length,
      rejected: apps.filter((a) => a.status === "REJECTED").length,
    }),
    [apps]
  );

  if (authLoading || !user) return <SkeletonScreen />;

  return (
    <main className="min-h-dvh bg-slate-50">
      <NavBar variant="admin" items={ADMIN_NAV} user={user} onLogout={handleLogout} />

      <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 space-y-6">
        <PageHeader
          eyebrow={
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 tracking-wider uppercase">
              <Users className="w-3.5 h-3.5" /> Candidatures
            </span>
          }
          title="Candidatures mentors"
          description="Valide les étudiants L3 qui postulent pour devenir mentors."
        />

        <div className="grid grid-cols-3 gap-3">
          <StatCard label="En attente" value={stats.pending} tone="amber" icon={<Clock />} delay={0.05} />
          <StatCard label="Acceptées" value={stats.accepted} tone="green" icon={<CheckCircle2 />} delay={0.1} />
          <StatCard label="Refusées" value={stats.rejected} tone="red" icon={<XCircle />} delay={0.15} />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto -mx-1 px-1 pb-1">
          {(
            [
              { v: "PENDING", label: "En attente", count: stats.pending },
              { v: "ACCEPTED", label: "Acceptées", count: stats.accepted },
              { v: "REJECTED", label: "Refusées", count: stats.rejected },
              { v: "ALL", label: "Toutes", count: apps.length },
            ] as { v: FilterType; label: string; count: number }[]
          ).map((f) => (
            <button
              key={f.v}
              type="button"
              onClick={() => setFilter(f.v)}
              className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                filter === f.v
                  ? "text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:border-slate-300"
              }`}
            >
              {filter === f.v && (
                <motion.span
                  layoutId="app-filter"
                  className="absolute inset-0 rounded-full bg-blue-950 -z-10"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              {f.label}
              <span
                className={`text-[10px] rounded-full font-black w-5 h-5 flex items-center justify-center ${
                  filter === f.v ? "bg-sky-400 text-blue-950" : "bg-slate-100 text-slate-700"
                }`}
              >
                {f.count}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <Card className="p-6 text-sm text-slate-500">Chargement...</Card>
        ) : filtered.length === 0 ? (
          <Card className="py-16 text-center">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-slate-100 flex items-center justify-center">
              <Users className="w-7 h-7 text-slate-400" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900">Aucune candidature</h3>
            <p className="text-sm text-slate-500 mt-1">
              {filter === "PENDING" ? "Aucune nouvelle candidature à traiter." : "Rien à afficher ici."}
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {filtered.map((app, i) => (
                <ApplicationCard
                  key={app.id}
                  app={app}
                  index={i}
                  expanded={expandedId === app.id}
                  adminComment={adminComment}
                  processing={processing}
                  onExpand={() => {
                    if (expandedId === app.id) {
                      setExpandedId(null);
                      setAdminComment("");
                    } else {
                      setExpandedId(app.id);
                      setAdminComment("");
                    }
                  }}
                  onAdminCommentChange={setAdminComment}
                  onAccept={handleAccept}
                  onReject={handleReject}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </main>
  );
}

function ApplicationCard({
  app,
  index,
  expanded,
  adminComment,
  processing,
  onExpand,
  onAdminCommentChange,
  onAccept,
  onReject,
}: {
  app: MentorApplication;
  index: number;
  expanded: boolean;
  adminComment: string;
  processing: boolean;
  onExpand: () => void;
  onAdminCommentChange: (v: string) => void;
  onAccept: (a: MentorApplication) => void;
  onReject: (a: MentorApplication) => void;
}) {
  const competences = parseCompetences(app.competences);
  const statusConfig = {
    PENDING: { label: "En attente", tone: "amber" as const, Icon: Clock },
    ACCEPTED: { label: "Acceptée", tone: "green" as const, Icon: CheckCircle2 },
    REJECTED: { label: "Refusée", tone: "red" as const, Icon: XCircle },
  }[app.status];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ delay: Math.min(index * 0.03, 0.2), duration: 0.3, ease }}
      className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
    >
      <div className="p-5">
        <div className="flex items-start gap-4 flex-wrap">
          <div className="flex items-start gap-4 flex-1 min-w-0">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-950 via-blue-900 to-sky-700 text-white flex items-center justify-center font-black text-sm flex-shrink-0 shadow-md shadow-blue-950/20">
              {app.user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h3 className="text-base font-extrabold text-slate-900 truncate">{app.user.name}</h3>
                <Badge tone={statusConfig.tone} size="xs">
                  {statusConfig.label}
                </Badge>
              </div>
              <p className="text-xs text-slate-600 mb-2 truncate">{app.user.email}</p>
              <div className="flex items-center gap-1.5 flex-wrap">
                {app.user.filiere && <Badge tone="sky" size="xs">{app.user.filiere}</Badge>}
                {app.user.niveau && <Badge tone="purple" size="xs">{app.user.niveau}</Badge>}
              </div>
              <p className="text-[11px] text-slate-500 mt-2 font-semibold">
                Postulé le{" "}
                {new Date(app.createdAt).toLocaleDateString("fr-FR", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={onExpand}
            rightIcon={
              <motion.span animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
                <ChevronDown className="w-3.5 h-3.5" />
              </motion.span>
            }
          >
            {expanded ? "Fermer" : "Détails"}
          </Button>
        </div>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              key="details"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease }}
              className="overflow-hidden"
            >
              <div className="mt-5 pt-5 border-t border-slate-200 space-y-4">
                <DetailRow label="Bio">{app.bio}</DetailRow>

                {competences.length > 0 && (
                  <div>
                    <Label>Compétences</Label>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {competences.map((c) => (
                        <span
                          key={c}
                          className="text-xs font-bold bg-slate-100 text-slate-700 px-2 py-1 rounded-full"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <DetailRow label="Disponibilités">{app.disponibilite}</DetailRow>
                {app.experience && <DetailRow label="Expérience">{app.experience}</DetailRow>}
                {app.message && <DetailRow label="Message à l'admin">{app.message}</DetailRow>}

                {app.adminComment && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                    <Label>Commentaire admin</Label>
                    <p className="text-sm text-slate-700 whitespace-pre-wrap mt-1">{app.adminComment}</p>
                  </div>
                )}

                {app.status === "PENDING" && (
                  <div className="pt-3 border-t border-slate-200 space-y-3">
                    <Textarea
                      label="Commentaire (optionnel si accepté, obligatoire si refusé)"
                      rows={2}
                      value={adminComment}
                      onChange={(e) => onAdminCommentChange(e.target.value)}
                      placeholder="Motif de refus ou message de bienvenue..."
                    />
                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        leftIcon={<Check className="w-4 h-4" />}
                        loading={processing}
                        onClick={() => onAccept(app)}
                        className="flex-1 bg-green-600 hover:bg-green-700 shadow-green-600/25"
                      >
                        Accepter
                      </Button>
                      <Button
                        variant="danger"
                        leftIcon={<X className="w-4 h-4" />}
                        loading={processing}
                        onClick={() => onReject(app)}
                        className="flex-1"
                      >
                        Refuser
                      </Button>
                    </div>
                  </div>
                )}

                {app.status === "ACCEPTED" && (
                  <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 border border-green-200 rounded-xl p-3">
                    <Sparkles className="w-4 h-4" />
                    Cet étudiant est désormais mentor et Premium.
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10px] font-black text-slate-500 uppercase tracking-wider">{children}</div>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label>{label}</Label>
      <p className="text-sm text-slate-700 whitespace-pre-wrap mt-1 leading-relaxed">{children}</p>
    </div>
  );
}
