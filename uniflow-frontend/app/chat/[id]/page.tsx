"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Send, Image as ImageIcon, Paperclip, Smile } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { SkeletonScreen, Badge, useToast } from "@/components/ui";

const ease = [0.25, 0.1, 0.25, 1] as const;

type ChatUser = { id: string; name: string; filiere?: string; niveau?: string; avatar?: string };
type Message = { id: string; senderId: string; contenu: string; createdAt: string };
type Conversation = {
  id: string;
  otherUser?: ChatUser | null;
  messages?: Message[];
};

function sameDay(a: string, b: string) {
  const da = new Date(a);
  const db = new Date(b);
  return da.toDateString() === db.toDateString();
}

function formatDaySeparator(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday = date.toDateString() === yesterday.toDateString();
  if (isToday) return "Aujourd'hui";
  if (isYesterday) return "Hier";
  return date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
}

export default function ChatDetailPage() {
  const params = useParams();
  const conversationId = params.id as string;
  const { user, loading: authLoading } = useAuth();
  const { error: toastError } = useToast();

  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const res = await api.get<Conversation>("/chat/" + conversationId);
        if (res.data) {
          setConversation(res.data);
          setMessages(res.data.messages || []);
        }
      } catch {
        // erreurs auth gerees par useAuth
      }
      setLoading(false);
    })();
  }, [conversationId, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const t = textareaRef.current;
    if (!t) return;
    t.style.height = "auto";
    t.style.height = Math.min(t.scrollHeight, 200) + "px";
  }, [newMessage]);

  const getOtherUser = () => conversation?.otherUser ?? null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    try {
      const res = await api.post<Message>("/chat/" + conversationId + "/messages", {
        contenu: newMessage,
      });
      if (res.data) {
        setMessages((prev) => [...prev, res.data as Message]);
        setNewMessage("");
      }
    } catch {
      toastError("Erreur", "Impossible d'envoyer le message.");
    }
    setSending(false);
  };

  if (authLoading || loading || !user) return <SkeletonScreen />;

  const other = getOtherUser();
  const initials = other?.name?.charAt(0).toUpperCase() || "?";

  return (
    <main className="min-h-dvh bg-slate-50 flex flex-col">
      <motion.header
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease }}
        className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200"
      >
        <div className="max-w-4xl mx-auto px-4 md:px-6 py-3 flex items-center gap-3">
          <Link
            href="/chat"
            aria-label="Retour aux discussions"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors flex-shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>

          <div className="relative flex-shrink-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-950 via-blue-900 to-sky-700 text-white flex items-center justify-center font-black text-sm shadow-md shadow-blue-950/20">
              {initials}
            </div>
            <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-500 border-2 border-white" />
          </div>

          <div className="flex-1 min-w-0">
            <h1 className="text-sm font-extrabold text-slate-900 truncate">{other?.name}</h1>
            <div className="flex items-center gap-1.5 mt-0.5">
              {other?.filiere && <Badge tone="sky" size="xs">{other.filiere}</Badge>}
              {other?.niveau && <Badge tone="purple" size="xs">{other.niveau}</Badge>}
            </div>
          </div>
        </div>
      </motion.header>

      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6">
        <div className="max-w-4xl mx-auto space-y-1">
          {messages.length === 0 ? (
            <EmptyConversation otherName={other?.name} />
          ) : (
            <MessagesList messages={messages} currentUserId={user.id} />
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <footer className="bg-white border-t border-slate-200 px-4 md:px-6 py-4">
        <form onSubmit={handleSend} className="max-w-4xl mx-auto">
          <div className="bg-slate-50 rounded-2xl border border-slate-200 focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-500/20 transition-all">
            <label htmlFor="chat-message" className="sr-only">
              Message
            </label>
            <textarea
              id="chat-message"
              ref={textareaRef}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(e as unknown as React.FormEvent);
                }
              }}
              placeholder="Écris ton message..."
              disabled={sending}
              rows={1}
              className="w-full px-4 py-3 bg-transparent outline-none text-sm font-medium text-slate-900 resize-none placeholder:text-slate-400 overflow-y-auto max-h-[200px]"
            />

            <div className="flex items-center justify-between px-2 py-1.5 border-t border-slate-200">
              <div className="flex items-center gap-0.5">
                <label
                  htmlFor="chat-photo"
                  className="flex items-center justify-center w-8 h-8 rounded-lg hover:bg-slate-200 cursor-pointer transition-colors text-slate-500 hover:text-sky-600"
                  title="Ajouter une photo"
                >
                  <ImageIcon className="w-4 h-4" />
                </label>
                <input
                  id="chat-photo"
                  type="file"
                  accept="image/*"
                  aria-label="Ajouter une photo"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) toastError("Pas encore dispo", "L'upload de photos arrive bientôt.");
                  }}
                />
                <label
                  htmlFor="chat-file"
                  className="flex items-center justify-center w-8 h-8 rounded-lg hover:bg-slate-200 cursor-pointer transition-colors text-slate-500 hover:text-sky-600"
                  title="Joindre un fichier"
                >
                  <Paperclip className="w-4 h-4" />
                </label>
                <input
                  id="chat-file"
                  type="file"
                  aria-label="Joindre un fichier"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) toastError("Pas encore dispo", "L'upload de fichiers arrive bientôt.");
                  }}
                />
                <button
                  type="button"
                  onClick={() => setNewMessage((v) => v + " 🙂")}
                  title="Emoji"
                  className="flex items-center justify-center w-8 h-8 rounded-lg hover:bg-slate-200 transition-colors text-slate-500 hover:text-sky-600"
                >
                  <Smile className="w-4 h-4" />
                </button>
              </div>

              <motion.button
                type="submit"
                disabled={sending || !newMessage.trim()}
                whileHover={{ scale: sending || !newMessage.trim() ? 1 : 1.04 }}
                whileTap={{ scale: sending || !newMessage.trim() ? 1 : 0.96 }}
                transition={{ duration: 0.15 }}
                className="inline-flex items-center gap-1.5 bg-sky-500 hover:bg-sky-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold px-4 py-1.5 rounded-xl transition-colors shadow-sm shadow-sky-500/20"
              >
                <span className="text-sm">{sending ? "Envoi..." : "Envoyer"}</span>
                <Send className="w-3.5 h-3.5" />
              </motion.button>
            </div>
          </div>

          <p className="text-[10px] text-slate-400 text-center mt-2 font-semibold">
            Entrée pour envoyer · Maj+Entrée pour une nouvelle ligne
          </p>
        </form>
      </footer>
    </main>
  );
}

function EmptyConversation({ otherName }: { otherName?: string }) {
  return (
    <div className="min-h-[40vh] flex flex-col items-center justify-center text-center">
      <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center mb-4">
        <Send className="w-7 h-7 text-sky-500" />
      </div>
      <p className="text-base font-extrabold text-slate-900">Dis bonjour à {otherName || "ce mentor"} !</p>
      <p className="text-sm text-slate-500 mt-1 max-w-sm">
        Présente-toi en quelques mots et explique sur quoi tu cherches de l&apos;aide.
      </p>
    </div>
  );
}

function MessagesList({
  messages,
  currentUserId,
}: {
  messages: Message[];
  currentUserId: string;
}) {
  const items: React.ReactNode[] = [];
  let lastMsg: Message | null = null;
  messages.forEach((msg, i) => {
    const showSeparator = !lastMsg || !sameDay(lastMsg.createdAt, msg.createdAt);
    if (showSeparator) {
      items.push(
        <div key={"sep-" + msg.id} className="flex items-center gap-3 py-4">
          <div className="flex-1 h-px bg-slate-200" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            {formatDaySeparator(msg.createdAt)}
          </span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>
      );
    }
    const isMe = msg.senderId === currentUserId;
    const prev = lastMsg;
    const isSameAuthorAsPrev =
      prev && prev.senderId === msg.senderId && sameDay(prev.createdAt, msg.createdAt);

    items.push(
      <AnimatePresence key={msg.id} initial={i >= messages.length - 1}>
        <motion.div
          initial={{ opacity: 0, y: 6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.22, ease }}
          className={`flex ${isMe ? "justify-end" : "justify-start"} ${isSameAuthorAsPrev ? "mt-0.5" : "mt-2"}`}
        >
          <div className={`max-w-[78%] sm:max-w-[70%] flex flex-col ${isMe ? "items-end" : "items-start"}`}>
            <div
              className={`px-3.5 py-2.5 ${
                isMe
                  ? "bg-gradient-to-br from-sky-500 to-sky-600 text-white rounded-2xl rounded-br-md shadow-sm shadow-sky-500/20"
                  : "bg-white text-slate-900 rounded-2xl rounded-bl-md border border-slate-200 shadow-sm"
              }`}
            >
              <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{msg.contenu}</p>
            </div>
            <div
              className={`text-[10px] text-slate-400 mt-1 font-semibold tabular-nums ${
                isMe ? "text-right" : "text-left"
              } px-1`}
            >
              {new Date(msg.createdAt).toLocaleTimeString("fr-FR", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    );
    lastMsg = msg;
  });

  return <div className="space-y-1">{items}</div>;
}
