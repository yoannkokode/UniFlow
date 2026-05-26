"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  Search,
  Users,
  Sparkles,
  Clock,
  MessageCircle,
  Lock,
  ArrowRight,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useAuth, logout } from "@/lib/auth";
import {
  NavBar,
  STUDENT_NAV,
  Card,
  Badge,
  Button,
  Input,
  PageHeader,
  SkeletonScreen,
  Skeleton,
  useToast,
} from "@/components/ui";

const ease = [0.25, 0.1, 0.25, 1] as const;

type MentorUser = { id: string; name: string; filiere?: string; niveau?: string };
type Mentor = {
  id: string;
  bio?: string;
  competences?: string;
  disponible?: boolean;
  user?: MentorUser;
};
type Filiere = { id: string; nom: string };
type Application = {
  id: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  adminComment?: string;
};

function parseCompetences(raw?: string): string[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export default function MentorsPage() {
  const { user, loading: authLoading } = useAuth();
  const { error: toastError, info } = useToast();
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [FILIERES, setFILIERES] = useState<string[]>([]);
  const [myApplication, setMyApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchFiliere, setSearchFiliere] = useState("");
  const [searchText, setSearchText] = useState("");
  const [contactingId, setContactingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const [mentorsRes, filieresRes, applicationRes] = await Promise.all([
          api.get<Mentor[]>("/mentors"),
          api.get<Filiere[]>("/filieres"),
          api.get<Application>("/mentors/my-application"),
        ]);
        if (mentorsRes.data) setMentors(mentorsRes.data);
        if (filieresRes.data) setFILIERES(filieresRes.data.map((f) => f.nom));
        if (applicationRes.data) setMyApplication(applicationRes.data);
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

  const handleContact = async (mentor: Mentor) => {
    if (contactingId) return;
    setContactingId(mentor.id);
    try {
      const res = await api.post<{
        conversation: { id: string };
        isNew: boolean;
      }>("/mentors/" + mentor.id + "/contact");
      const convId = res.data?.conversation?.id;
      if (!convId) {
        toastError("Erreur", "Conversation introuvable.");
        setContactingId(null);
        return;
      }
      if (res.data?.isNew) {
        info("Conversation démarrée", "Un message de bienvenue a été envoyé.");
      }
      window.location.href = "/chat/" + convId;
    } catch (err) {
      toastError(
        "Impossible de contacter",
        err instanceof ApiError ? err.message : "Réessaie dans un instant."
      );
      setContactingId(null);
    }
  };

  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredMentors = mentors.filter((m) => {
    if (searchFiliere && m.user?.filiere !== searchFiliere) return false;
    if (normalizedSearch) {
      const competencesStr = parseCompetences(m.competences).join(" ").toLowerCase();
      const haystack = (m.user?.name + " " + m.bio + " " + competencesStr).toLowerCase();
      if (!haystack.includes(normalizedSearch)) return false;
    }
    return true;
  });

  const canApply = user?.niveau === "L3" && !myApplication;

  if (authLoading || !user) return <SkeletonScreen />;

  return (
    <main className="min-h-dvh bg-slate-50">
      <NavBar variant="student" items={STUDENT_NAV} user={user} onLogout={handleLogout} />

      <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-6">
        <PageHeader
          eyebrow={
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 tracking-wider uppercase">
              <Users className="w-3.5 h-3.5" />
              Communauté
            </span>
          }
          title="Mentors"
          description="Connecte-toi avec les étudiants de L3 de ta filière pour obtenir des conseils, méthodes et retours d'expérience."
          actions={
            canApply ? (
              <Link href="/mentors/apply">
                <Button variant="secondary" leftIcon={<Sparkles className="w-4 h-4" />}>
                  Devenir mentor
                </Button>
              </Link>
            ) : null
          }
        />

        {myApplication && <ApplicationStatus application={myApplication} canRetry={user.niveau === "L3"} />}

        <Card delay={0.1} className="p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <Input
              label="Rechercher"
              placeholder="Nom, bio ou compétence..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
              wrapperClassName="md:max-w-md w-full"
            />
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
              <Users className="w-3.5 h-3.5" />
              <span>
                {filteredMentors.length} mentor{filteredMentors.length > 1 ? "s" : ""}{" "}
                {searchFiliere || normalizedSearch ? "trouvé(s)" : "disponible(s)"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto -mx-1 px-1 pb-1">
            <FilterPill active={searchFiliere === ""} onClick={() => setSearchFiliere("")}>
              Toutes les filières
            </FilterPill>
            {FILIERES.map((f) => (
              <FilterPill key={f} active={searchFiliere === f} onClick={() => setSearchFiliere(f)}>
                {f}
              </FilterPill>
            ))}
          </div>
        </Card>

        {loading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-2xl p-5 flex gap-4">
                <Skeleton className="w-14 h-14 rounded-full flex-shrink-0" />
                <div className="flex-1 space-y-2.5">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-2.5 w-full" />
                  <Skeleton className="h-6 w-24 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredMentors.length === 0 ? (
          <EmptyMentors hasFilter={!!searchFiliere || !!normalizedSearch} />
        ) : (
          <motion.div layout className="grid md:grid-cols-2 gap-4">
            <AnimatePresence initial={false} mode="popLayout">
              {filteredMentors.map((mentor, i) => (
                <MentorCard
                  key={mentor.id}
                  mentor={mentor}
                  isPremium={!!user.isPremium}
                  index={i}
                  onContact={handleContact}
                  contacting={contactingId === mentor.id}
                  disabled={!!contactingId && contactingId !== mentor.id}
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
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
        active ? "text-white" : "bg-white border border-slate-200 text-slate-700 hover:border-slate-300"
      }`}
    >
      {active && (
        <motion.span
          layoutId="filter-pill"
          className="absolute inset-0 rounded-full bg-blue-950 -z-10"
          transition={{ type: "spring", stiffness: 400, damping: 32 }}
        />
      )}
      {children}
    </button>
  );
}

function ApplicationStatus({
  application,
  canRetry,
}: {
  application: Application;
  canRetry: boolean;
}) {
  const config = {
    PENDING: {
      icon: Clock,
      title: "Ta candidature est en cours d'examen",
      desc: "L'administration va examiner ton dossier et te répondre rapidement.",
      tone: "amber" as const,
      container: "bg-amber-50 border-amber-200",
      iconBg: "bg-amber-100 text-amber-700",
    },
    ACCEPTED: {
      icon: CheckCircle2,
      title: "Félicitations, tu es mentor !",
      desc: "Tu es désormais Premium et visible auprès des autres étudiants.",
      tone: "green" as const,
      container: "bg-green-50 border-green-200",
      iconBg: "bg-green-100 text-green-700",
    },
    REJECTED: {
      icon: XCircle,
      title: "Candidature non retenue cette fois-ci",
      desc: application.adminComment
        ? "Motif : " + application.adminComment
        : "Tu peux retenter en améliorant ta présentation.",
      tone: "red" as const,
      container: "bg-red-50 border-red-200",
      iconBg: "bg-red-100 text-red-700",
    },
  }[application.status];

  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease }}
      className={`flex items-start gap-4 p-5 rounded-2xl border ${config.container}`}
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${config.iconBg}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-extrabold text-slate-900">{config.title}</p>
        <p className="text-xs text-slate-700 mt-1 leading-relaxed">{config.desc}</p>
        {application.status === "REJECTED" && canRetry && (
          <Link
            href="/mentors/apply"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 hover:text-red-900 underline-offset-2 hover:underline mt-2"
          >
            Repostuler <ArrowRight className="w-3 h-3" />
          </Link>
        )}
      </div>
    </motion.div>
  );
}

function EmptyMentors({ hasFilter }: { hasFilter: boolean }) {
  return (
    <Card className="py-16 text-center">
      <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-slate-100 flex items-center justify-center">
        <Users className="w-7 h-7 text-slate-400" />
      </div>
      <h3 className="text-base font-extrabold text-slate-900">Aucun mentor trouvé</h3>
      <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
        {hasFilter
          ? "Essaie avec un autre filtre ou une autre recherche."
          : "Pour l'instant, aucun mentor n'est disponible. Reviens plus tard !"}
      </p>
    </Card>
  );
}

function MentorCard({
  mentor,
  isPremium,
  index,
  onContact,
  contacting,
  disabled,
}: {
  mentor: Mentor;
  isPremium: boolean;
  index: number;
  onContact: (m: Mentor) => void;
  contacting: boolean;
  disabled: boolean;
}) {
  const competences = parseCompetences(mentor.competences);
  const initials = mentor.user?.name?.charAt(0).toUpperCase() || "?";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.3), duration: 0.4, ease }}
      whileHover={{ y: -3 }}
      className="group bg-white rounded-2xl border border-slate-200 hover:border-sky-300 hover:shadow-lg hover:shadow-sky-500/5 transition-colors p-5 flex gap-4"
    >
      <div className="relative flex-shrink-0">
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-950 via-blue-900 to-sky-700 text-white flex items-center justify-center font-black text-lg shadow-md shadow-blue-950/20">
          {initials}
        </div>
        {mentor.disponible && (
          <span
            className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-green-500 border-2 border-white"
            aria-label="Disponible"
          />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1.5">
          <h3 className="text-base font-extrabold text-slate-900 truncate">{mentor.user?.name}</h3>
          {mentor.disponible && <Badge tone="green" size="xs">Dispo</Badge>}
        </div>
        <div className="flex items-center gap-1.5 flex-wrap mb-2.5">
          {mentor.user?.filiere && <Badge tone="sky" size="xs">{mentor.user.filiere}</Badge>}
          {mentor.user?.niveau && <Badge tone="purple" size="xs">{mentor.user.niveau}</Badge>}
        </div>

        {mentor.bio && (
          <p className="text-xs text-slate-600 leading-relaxed mb-3 line-clamp-2">{mentor.bio}</p>
        )}

        {competences.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {competences.slice(0, 5).map((c) => (
              <span
                key={c}
                className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full"
              >
                {c}
              </span>
            ))}
            {competences.length > 5 && (
              <span className="text-[10px] font-bold text-slate-500 px-1">+{competences.length - 5}</span>
            )}
          </div>
        )}

        {isPremium ? (
          <Button
            size="sm"
            loading={contacting}
            disabled={disabled}
            onClick={() => onContact(mentor)}
            leftIcon={!contacting ? <MessageCircle className="w-3.5 h-3.5" /> : undefined}
          >
            {contacting ? "Ouverture..." : "Contacter"}
          </Button>
        ) : (
          <Link
            href="/premium"
            className="inline-flex items-center gap-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            Premium pour contacter
          </Link>
        )}
      </div>
    </motion.div>
  );
}

