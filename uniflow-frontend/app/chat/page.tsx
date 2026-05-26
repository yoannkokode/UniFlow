"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Search,
  MessageCircle,
  Users,
  ArrowRight,
  MessagesSquare,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuth, logout } from "@/lib/auth";
import {
  NavBar,
  STUDENT_NAV,
  Card,
  Badge,
  Input,
  PageHeader,
  SkeletonScreen,
  Skeleton,
} from "@/components/ui";

const ease = [0.25, 0.1, 0.25, 1] as const;

type ChatUser = { id: string; name: string; filiere?: string; niveau?: string; avatar?: string };
type Message = { id: string; senderId: string; contenu: string; createdAt: string };
type Conversation = {
  id: string;
  otherUser?: ChatUser | null;
  lastMessage?: Message | null;
  createdAt: string;
};

function formatDateShort(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);
  if (diffHours < 1) {
    const minutes = Math.floor(diffMs / (1000 * 60));
    return minutes <= 1 ? "à l'instant" : `il y a ${minutes} min`;
  }
  if (diffHours < 24) {
    return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }
  if (diffHours < 24 * 7) {
    return date.toLocaleDateString("fr-FR", { weekday: "short" });
  }
  return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

export default function ChatListPage() {
  const { user, loading: authLoading } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const res = await api.get<Conversation[]>("/chat");
        if (res.data) setConversations(res.data);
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

  const normalized = search.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!normalized) return conversations;
    return conversations.filter((c) => {
      const name = c.otherUser?.name?.toLowerCase() || "";
      const last = c.lastMessage?.contenu?.toLowerCase() || "";
      return name.includes(normalized) || last.includes(normalized);
    });
  }, [conversations, normalized]);

  if (authLoading || !user) return <SkeletonScreen />;

  return (
    <main className="min-h-dvh bg-slate-50">
      <NavBar variant="student" items={STUDENT_NAV} user={user} onLogout={handleLogout} />

      <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 space-y-6">
        <PageHeader
          eyebrow={
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 tracking-wider uppercase">
              <MessageCircle className="w-3.5 h-3.5" />
              Messagerie
            </span>
          }
          title="Mes discussions"
          description={
            conversations.length > 0
              ? `${conversations.length} conversation${conversations.length > 1 ? "s" : ""} avec tes mentors`
              : "Connecte-toi avec les mentors de ta filière pour démarrer une conversation."
          }
        />

        {conversations.length > 0 && (
          <Input
            placeholder="Rechercher par nom ou message..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        )}

        {loading ? (
          <Card className="overflow-hidden p-0">
            <div className="divide-y divide-slate-100">
              {[0, 1, 2].map((i) => (
                <div key={i} className="p-4 flex items-center gap-3">
                  <Skeleton className="w-12 h-12 rounded-full flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3 w-2/5" />
                    <Skeleton className="h-2.5 w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ) : conversations.length === 0 ? (
          <Card className="py-16 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-sky-50 to-white border border-sky-100 flex items-center justify-center">
              <MessagesSquare className="w-7 h-7 text-sky-500" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900">Aucune conversation</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto mb-5">
              Trouve un mentor dans ta filière et commence à échanger dès maintenant.
            </p>
            <Link
              href="/mentors"
              className="inline-flex items-center gap-1.5 bg-sky-500 hover:bg-sky-600 text-white font-bold px-5 py-2.5 rounded-xl transition-colors shadow-md shadow-sky-500/25"
            >
              <Users className="w-4 h-4" />
              Voir les mentors
            </Link>
          </Card>
        ) : filtered.length === 0 ? (
          <Card className="py-12 text-center">
            <p className="text-sm text-slate-600">Aucun résultat pour « {search} ».</p>
          </Card>
        ) : (
          <Card className="overflow-hidden p-0">
            <div className="divide-y divide-slate-100">
              {filtered.map((conv, i) => {
                const other = conv.otherUser;
                const last = conv.lastMessage;
                const isMine = last?.senderId === user.id;
                const initials = other?.name?.charAt(0).toUpperCase() || "?";

                return (
                  <motion.div
                    key={conv.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.03, 0.2), duration: 0.3, ease }}
                  >
                    <Link
                      href={"/chat/" + conv.id}
                      className="flex items-center gap-3.5 p-4 hover:bg-sky-50/40 transition-colors group"
                    >
                      <div className="relative flex-shrink-0">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-950 via-blue-900 to-sky-700 text-white flex items-center justify-center font-black shadow-md shadow-blue-950/15">
                          {initials}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <h3 className="text-sm font-extrabold text-slate-900 truncate">{other?.name}</h3>
                          {last && (
                            <span className="text-[10px] text-slate-500 font-semibold flex-shrink-0 tabular-nums">
                              {formatDateShort(last.createdAt)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                          {other?.filiere && <Badge tone="sky" size="xs">{other.filiere}</Badge>}
                          {other?.niveau && <Badge tone="purple" size="xs">{other.niveau}</Badge>}
                        </div>
                        {last && (
                          <p className="text-xs text-slate-600 truncate leading-relaxed">
                            <span className={isMine ? "font-bold text-slate-500" : "font-semibold"}>
                              {isMine ? "Toi : " : ""}
                            </span>
                            {last.contenu}
                          </p>
                        )}
                      </div>

                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-600 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </Card>
        )}
      </div>
    </main>
  );
}
