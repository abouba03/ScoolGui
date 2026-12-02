"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowUp,
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  FileDown,
  FileText,
  Lightbulb,
  Loader2,
  MessageCircle,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface Source {
  id: string;
  type: string;
  title: string;
  href: string;
}

interface MentorMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  sources: Source[];
  suggestedReplies: string[];
}

interface Conversation {
  id: string;
  title: string;
  updatedAt: string;
}

interface PrintSelection {
  title: string;
  messages: MentorMessage[];
}

interface MentorWorkspaceProps {
  classroomId: string;
  classroomName: string;
  firstName: string | null;
  initialConversationId?: string;
  dedicated?: boolean;
}

const promptSuggestions = [
  { icon: BookOpen, label: "Explique-moi une notion", prompt: "Peux-tu m’expliquer une notion importante de mes cours avec un exemple ?" },
  { icon: Lightbulb, label: "Aide-moi à réviser", prompt: "Aide-moi à choisir quoi réviser cette semaine en fonction de mes cours." },
  { icon: FileText, label: "Trouve une ressource", prompt: "Quelles ressources de ma classe peuvent m’aider à progresser ?" },
];

function messageMetadata(value: unknown): Pick<MentorMessage, "sources" | "suggestedReplies"> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return { sources: [], suggestedReplies: [] };
  }
  const record = value as Record<string, unknown>;
  const sources = Array.isArray(record.sources)
    ? record.sources.filter((source): source is Source => {
        if (typeof source !== "object" || source === null) return false;
        const item = source as Record<string, unknown>;
        return ["id", "type", "title", "href"].every((key) => typeof item[key] === "string");
      })
    : [];
  const suggestedReplies = Array.isArray(record.suggestedReplies)
    ? record.suggestedReplies.filter((reply): reply is string => typeof reply === "string")
    : [];
  return { sources, suggestedReplies };
}

function formatTime(date: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

async function readApiResponse(response: Response): Promise<Record<string, any>> {
  const text = await response.text();
  if (!text.trim()) {
    throw new Error(response.ok ? "Le serveur n’a renvoyé aucune donnée." : `Erreur serveur (${response.status}).`);
  }

  try {
    const data: unknown = JSON.parse(text);
    if (typeof data !== "object" || data === null || Array.isArray(data)) {
      throw new Error();
    }
    return data as Record<string, any>;
  } catch {
    throw new Error(`Réponse invalide du serveur (${response.status}). Réessayez dans un instant.`);
  }
}

function getFileName(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "discussion-mentor";
}

function getWordParagraphs(content: string, Paragraph: typeof import("docx").Paragraph, TextRun: typeof import("docx").TextRun, HeadingLevel: typeof import("docx").HeadingLevel) {
  const paragraphs: InstanceType<typeof Paragraph>[] = [];
  let textBuffer: string[] = [];

  const inlineRuns = (value: string) => {
    const parts = value.split(/(\*\*.+?\*\*|__.+?__|`.+?`|\*.+?\*|_.+?_)/g).filter(Boolean);
    return parts.map((part) => {
      if ((part.startsWith("**") && part.endsWith("**")) || (part.startsWith("__") && part.endsWith("__"))) {
        return new TextRun({ text: part.slice(2, -2), bold: true });
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return new TextRun({ text: part.slice(1, -1), font: "Courier New" });
      }
      if ((part.startsWith("*") && part.endsWith("*")) || (part.startsWith("_") && part.endsWith("_"))) {
        return new TextRun({ text: part.slice(1, -1), italics: true });
      }
      return new TextRun({ text: part });
    });
  };

  const flushText = () => {
    if (textBuffer.length === 0) return;
    paragraphs.push(new Paragraph({ children: inlineRuns(textBuffer.join(" ")) }));
    textBuffer = [];
  };

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) {
      flushText();
      continue;
    }

    const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushText();
      const level = heading[1].length;
      paragraphs.push(new Paragraph({
        heading: level === 1 ? HeadingLevel.HEADING_1 : level === 2 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3,
        children: inlineRuns(heading[2]),
      }));
      continue;
    }

    const bullet = trimmed.match(/^[-*]\s+(.+)$/);
    if (bullet) {
      flushText();
      paragraphs.push(new Paragraph({ bullet: { level: 0 }, children: inlineRuns(bullet[1]) }));
      continue;
    }

    const numbered = trimmed.match(/^(\d+)\.\s+(.+)$/);
    if (numbered) {
      flushText();
      paragraphs.push(new Paragraph({ children: [new TextRun({ text: `${numbered[1]}. `, bold: true }), ...inlineRuns(numbered[2])] }));
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      flushText();
      continue;
    }
    textBuffer.push(trimmed);
  }
  flushText();
  return paragraphs;
}

export default function MentorWorkspace({
  classroomId,
  classroomName,
  firstName,
  initialConversationId,
  dedicated = false,
}: MentorWorkspaceProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(initialConversationId ?? null);
  const [messages, setMessages] = useState<MentorMessage[]>([]);
  const [input, setInput] = useState("");
  const [loadingConversation, setLoadingConversation] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exportingWord, setExportingWord] = useState(false);
  const [printSelection, setPrintSelection] = useState<PrintSelection | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const skipNextLoadRef = useRef<string | null>(null);
  const loadSequenceRef = useRef(0);
  const baseUrl = `/api/virtual-classrooms/${classroomId}/mentor/conversations`;

  const loadConversationList = useCallback(async () => {
    setLoadingConversation(true);
    setError(null);
    try {
      const response = await fetch(baseUrl);
      const data = await readApiResponse(response);
      if (!response.ok) throw new Error(data.error || "Impossible de charger les discussions.");
      const items: Conversation[] = data.conversations;
      setConversations(items);
      if (items.length > 0) {
        setActiveConversationId((current) =>
          current ?? (initialConversationId && items.some((item) => item.id === initialConversationId)
            ? initialConversationId
            : items[0].id)
        );
      }
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Impossible de charger les discussions.");
      setLoadingConversation(false);
    }
  }, [baseUrl, initialConversationId]);

  useEffect(() => {
    void loadConversationList();
  }, [loadConversationList]);

  const loadMessages = useCallback(async () => {
    if (!activeConversationId) {
      setMessages([]);
      setLoadingConversation(false);
      return;
    }
    if (skipNextLoadRef.current === activeConversationId) {
      skipNextLoadRef.current = null;
      return;
    }

    const sequence = ++loadSequenceRef.current;
    setLoadingConversation(true);
    setError(null);
    try {
      const response = await fetch(`${baseUrl}/${activeConversationId}`);
      const data = await readApiResponse(response);
      if (!response.ok) throw new Error(data.error || "Impossible de charger cette discussion.");
      if (sequence !== loadSequenceRef.current) return;
      setMessages(
        data.messages.map((message: Record<string, unknown>) => ({
          id: String(message.id),
          role: message.role === "user" ? "user" : "assistant",
          content: String(message.content),
          createdAt: new Date(String(message.createdAt)).toISOString(),
          ...messageMetadata({
            sources: message.sources,
            suggestedReplies: message.suggestedReplies,
          }),
        }))
      );
    } catch (loadError) {
      if (sequence !== loadSequenceRef.current) return;
      setError(loadError instanceof Error ? loadError.message : "Impossible de charger cette discussion.");
    } finally {
      if (sequence === loadSequenceRef.current) setLoadingConversation(false);
    }
  }, [activeConversationId, baseUrl]);

  useEffect(() => {
    void loadMessages();
  }, [loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  useEffect(() => {
    if (!printSelection) return;
    const previousTitle = window.document.title;
    window.document.title = `${getFileName(printSelection.title)}-${getFileName(classroomName)}`;
    const finishPrinting = () => {
      window.document.title = previousTitle;
      setPrintSelection(null);
    };
    window.addEventListener("afterprint", finishPrinting, { once: true });
    const timeout = window.setTimeout(() => window.print(), 100);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("afterprint", finishPrinting);
      window.document.title = previousTitle;
    };
  }, [classroomName, printSelection]);

  function printMessages(title: string, selectedMessages: MentorMessage[]) {
    if (selectedMessages.length === 0) return;
    setError(null);
    setPrintSelection({ title, messages: selectedMessages });
  }

  async function downloadWord(title: string, selectedMessages: MentorMessage[]) {
    if (selectedMessages.length === 0 || exportingWord) return;
    setError(null);
    setExportingWord(true);
    try {
      const { Document, HeadingLevel, Packer, Paragraph, TextRun } = await import("docx");
      const children = [
        new Paragraph({ text: title, heading: HeadingLevel.TITLE }),
        new Paragraph({ text: classroomName, style: "Subtitle" }),
        new Paragraph({ text: `Exporté le ${new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short" }).format(new Date())}` }),
        new Paragraph({ text: "" }),
      ];

      selectedMessages.forEach((message) => {
        children.push(new Paragraph({
          children: [
            new TextRun({ text: message.role === "user" ? "Vous" : "Mentor IA", bold: true, color: message.role === "user" ? "4338CA" : "0F766E" }),
            new TextRun({ text: ` · ${formatTime(message.createdAt)}`, italics: true, color: "64748B" }),
          ],
        }));
        children.push(...getWordParagraphs(message.content, Paragraph, TextRun, HeadingLevel));
        if (message.role === "assistant" && message.sources.length > 0) {
          children.push(new Paragraph({
            children: [
              new TextRun({ text: "Sources : ", bold: true }),
              new TextRun({ text: message.sources.map((source) => source.title).join(" · "), color: "4338CA" }),
            ],
          }));
        }
        children.push(new Paragraph({ text: "" }));
      });

      const document = new Document({ sections: [{ children }] });
      const blob = await Packer.toBlob(document);
      const url = URL.createObjectURL(blob);
      const link = window.document.createElement("a");
      link.href = url;
      link.download = `${getFileName(title)}.docx`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (exportError) {
      console.error("Mentor Word export failed:", exportError);
      setError("Le fichier Word n’a pas pu être créé. Réessayez dans un instant.");
    } finally {
      setExportingWord(false);
    }
  }

  const activeConversationTitle = conversations.find((item) => item.id === activeConversationId)?.title ?? "Discussion MentorIA";

  async function createConversation() {
    setError(null);
    try {
      const response = await fetch(baseUrl, { method: "POST" });
      const data = await readApiResponse(response);
      if (!response.ok) throw new Error(data.error || "Impossible de créer une discussion.");
      const conversation: Conversation = data.conversation;
      setConversations((current) => [conversation, ...current]);
      skipNextLoadRef.current = conversation.id;
      setActiveConversationId(conversation.id);
      setMessages([]);
      setInput("");
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Impossible de créer une discussion.");
    }
  }

  async function deleteConversation(conversationId: string) {
    if (!window.confirm("Supprimer cette discussion et son historique ?")) return;
    setError(null);
    try {
      const response = await fetch(`${baseUrl}/${conversationId}`, { method: "DELETE" });
      const data = await readApiResponse(response);
      if (!response.ok) throw new Error(data.error || "Impossible de supprimer la discussion.");
      const remaining = conversations.filter((conversation) => conversation.id !== conversationId);
      setConversations(remaining);
      if (activeConversationId === conversationId) {
        setActiveConversationId(remaining[0]?.id ?? null);
        setMessages([]);
      }
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Impossible de supprimer la discussion.");
    }
  }

  async function sendMessage(event?: FormEvent, suggested?: string) {
    event?.preventDefault();
    const text = (suggested ?? input).trim();
    if (!text || sending) return;

    let conversationId = activeConversationId;
    if (!conversationId) {
      try {
        const response = await fetch(baseUrl, { method: "POST" });
        const data = await readApiResponse(response);
        if (!response.ok) throw new Error(data.error || "Impossible de créer une discussion.");
        const conversation: Conversation = data.conversation;
        conversationId = conversation.id;
        setConversations((current) => [conversation, ...current]);
        skipNextLoadRef.current = conversation.id;
        setActiveConversationId(conversation.id);
      } catch (createError) {
        setError(createError instanceof Error ? createError.message : "Impossible de créer une discussion.");
        return;
      }
    }

    setInput("");
    setError(null);
    setSending(true);
    const temporaryId = `pending-${Date.now()}`;
    setMessages((current) => [
      ...current,
      {
        id: temporaryId,
        role: "user",
        content: text,
        createdAt: new Date().toISOString(),
        sources: [],
        suggestedReplies: [],
      },
    ]);

    try {
      const response = await fetch(`${baseUrl}/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await readApiResponse(response);
      if (!response.ok) throw new Error(data.error || "Le Mentor n’a pas pu répondre.");
      const assistant = data.message;
      setMessages((current) => [
        ...current,
        {
          id: assistant.id,
          role: "assistant",
          content: assistant.content,
          createdAt: new Date(assistant.createdAt).toISOString(),
          ...messageMetadata({
            sources: assistant.sources,
            suggestedReplies: assistant.suggestedReplies,
          }),
        },
      ]);
      setConversations((current) => {
        const updated = current.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                title:
                  conversation.title === "Nouvelle discussion"
                    ? text.slice(0, 72)
                    : conversation.title,
                updatedAt: new Date().toISOString(),
              }
            : conversation
        );
        return updated.sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
      });
    } catch (sendError) {
      setMessages((current) =>
        current.map((message) =>
          message.id === temporaryId
            ? { ...message, id: `saved-${temporaryId}` }
            : message
        )
      );
      setInput(text);
      setError(sendError instanceof Error ? sendError.message : "Le Mentor n’a pas pu répondre.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className={cn(
      "mx-auto flex w-full max-w-[1500px] gap-5",
      dedicated
        ? "h-full min-h-0 flex-col px-0 py-0 lg:flex-row"
        : "min-h-[calc(100vh-7rem)] flex-col px-3 py-4 sm:px-6 sm:py-7 lg:flex-row"
    )}>
      {!dedicated && <aside className="flex w-full shrink-0 flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white/80 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70 lg:w-80 print:hidden">
        <div className="border-b border-slate-200/70 p-4 dark:border-zinc-800">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-slate-900 dark:text-white">Mentor IA</p>
              <p className="text-xs text-slate-500">{classroomName}</p>
            </div>
          </div>
          <Button onClick={() => void createConversation()} className="w-full rounded-xl">
            <Plus className="mr-2 h-4 w-4" />
            Nouvelle discussion
          </Button>
          <Link
            href={`/classes-virtuelles/${classroomId}/mentor/plan`}
            className="mt-2 flex h-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/5 px-3 text-sm font-semibold text-primary transition hover:bg-primary/10"
          >
            <CalendarDays className="mr-2 h-4 w-4" />
            Mon plan d’étude
          </Link>
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto p-3">
          <p className="px-2 pb-2 pt-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Discussions enregistrées
          </p>
          {conversations.length === 0 && !loadingConversation ? (
            <p className="px-2 py-4 text-sm text-slate-500">Votre historique apparaîtra ici.</p>
          ) : (
            conversations.map((conversation) => (
              <div
                key={conversation.id}
                className={cn(
                  "group flex items-center gap-1 rounded-xl p-1 transition",
                  activeConversationId === conversation.id
                    ? "bg-primary/5"
                    : "hover:bg-slate-100 dark:hover:bg-zinc-900"
                )}
              >
                <button
                  type="button"
                  onClick={() => setActiveConversationId(conversation.id)}
                  className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-2.5 text-left"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                    {conversation.title}
                  </span>
                  {activeConversationId === conversation.id && (
                    <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-primary" />
                  )}
                </button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Supprimer ${conversation.title}`}
                  onClick={() => void deleteConversation(conversation.id)}
                  className="h-8 w-8 shrink-0 text-slate-400 opacity-100 hover:text-destructive sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-slate-200/70 p-4 text-xs leading-5 text-slate-500 dark:border-zinc-800">
          Le Mentor utilise les ressources disponibles dans cette classe. Vérifiez les informations importantes dans leur source.
        </div>
      </aside>}

      <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white/85 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70 print:hidden">
        <header className="flex flex-col gap-3 border-b border-slate-200/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:border-zinc-800">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Assistant d’apprentissage
            </p>
            <h1 className="mt-1 truncate text-lg font-black text-slate-900 dark:text-white">
              {activeConversationId
                ? conversations.find((item) => item.id === activeConversationId)?.title ?? "Discussion"
                : "Comment puis-je vous aider ?"}
            </h1>
          </div>
          <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
            {dedicated && (
              <Button asChild variant="outline" size="sm" className="rounded-xl">
                <Link href={`/classes-virtuelles/${classroomId}/mentor`}>
                  <ArrowLeft className="mr-1.5 h-4 w-4" />
                  Quitter
                </Link>
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!activeConversationId || messages.length === 0 || loadingConversation || sending || exportingWord}
              onClick={() => printMessages(activeConversationTitle, messages)}
              className="rounded-xl"
              title="Ouvrir l’impression pour enregistrer la discussion au format PDF"
            >
              <FileDown className="mr-1.5 h-4 w-4" />
              PDF
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!activeConversationId || messages.length === 0 || loadingConversation || sending || exportingWord}
              onClick={() => void downloadWord(activeConversationTitle, messages)}
              className="rounded-xl"
            >
              {exportingWord ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <FileText className="mr-1.5 h-4 w-4" />}
              Word
            </Button>
          </div>
        </header>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-5 sm:px-6">
          {loadingConversation ? (
            <div className="flex h-full min-h-40 items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin" />
              Chargement de la discussion…
            </div>
          ) : messages.length === 0 ? (
            <div className="mx-auto flex min-h-[45vh] max-w-2xl flex-col items-center justify-center text-center">
              <h2 className="mt-5 text-2xl font-black text-slate-900 dark:text-white">
                Bonjour{firstName ? ` ${firstName}` : ""} !
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500 dark:text-slate-400">
                Posez une question, révisez une notion ou demandez où trouver un cours, un exercice, un devoir ou un challenge de votre classe.
              </p>
              <div className="mt-6 grid w-full gap-3 text-left sm:grid-cols-3">
                {promptSuggestions.map(({ icon: Icon, label, prompt }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => void sendMessage(undefined, prompt)}
                    disabled={sending}
                    className="rounded-2xl border border-slate-200 bg-white p-4 text-sm font-semibold text-slate-700 transition hover:border-primary/30 hover:bg-primary/5 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-slate-200"
                  >
                    <Icon className="mb-3 h-5 w-5 text-primary" />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <article
                key={message.id}
                className={cn(
                  "mx-auto flex w-full max-w-4xl gap-3",
                  message.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {message.role === "assistant" && (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Sparkles className="h-4 w-4" />
                  </div>
                )}
                <div
                  className={cn(
                    "min-w-0 max-w-[90%] rounded-2xl px-4 py-3 sm:max-w-[82%]",
                    message.role === "user"
                      ? "rounded-br-md bg-primary text-primary-foreground"
                      : "rounded-tl-md border border-slate-200/80 bg-slate-50 text-slate-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-slate-100"
                  )}
                >
                  {message.role === "assistant" ? (
                    <>
                      <div className="prose prose-sm max-w-none break-words dark:prose-invert prose-p:leading-6 prose-a:text-primary">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-200/70 pt-2 text-[11px] text-slate-400 dark:border-zinc-700">
                        <span>{message.sources.length > 0 ? "Appuyée par des ressources de la classe" : "Connaissances générales · sans recherche Web en direct"}</span>
                        <time dateTime={message.createdAt}>{formatTime(message.createdAt)}</time>
                      </div>
                      {message.sources.length > 0 && (
                        <details className="group mt-3 border-t border-slate-200/70 pt-3 dark:border-zinc-700">
                          <summary className="flex cursor-pointer list-none items-center gap-1.5 text-xs font-bold text-slate-600 marker:hidden dark:text-slate-300">
                            <BookOpen className="h-3.5 w-3.5" />
                            Sources de la classe ({message.sources.length})
                            <ChevronRight className="ml-auto h-3.5 w-3.5 transition-transform group-open:rotate-90" />
                          </summary>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {message.sources.map((source) => (
                              <Link
                                key={source.id}
                                href={source.href}
                                className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-primary/20 bg-white px-2.5 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/5 dark:bg-zinc-950"
                              >
                                <span className="shrink-0 rounded bg-primary/5 px-1.5 py-0.5 text-[9px] uppercase">
                                  {source.type}
                                </span>
                                <span className="truncate">{source.title}</span>
                                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                              </Link>
                            ))}
                          </div>
                        </details>
                      )}
                      {message.suggestedReplies.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {message.suggestedReplies.map((reply) => (
                            <Button
                              key={reply}
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={sending}
                              onClick={() => void sendMessage(undefined, reply)}
                              className="h-auto whitespace-normal rounded-full border-primary/20 bg-white px-3 py-1.5 text-left text-xs text-primary dark:bg-zinc-950"
                            >
                              {reply}
                            </Button>
                          ))}
                        </div>
                      )}
                      <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-slate-200/70 pt-2 dark:border-zinc-700">
                        <span className="mr-auto text-[11px] text-slate-400">Créer un fichier à partir de cette réponse</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={sending || exportingWord}
                          onClick={() => printMessages("Réponse du Mentor", [message])}
                          className="h-8 rounded-lg px-2 text-xs"
                          title="Ouvrir l’impression pour enregistrer cette réponse au format PDF"
                        >
                          <FileDown className="mr-1 h-3.5 w-3.5" />
                          PDF
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={sending || exportingWord}
                          onClick={() => void downloadWord("Réponse du Mentor", [message])}
                          className="h-8 rounded-lg px-2 text-xs"
                        >
                          <FileText className="mr-1 h-3.5 w-3.5" />
                          Word
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="whitespace-pre-wrap break-words text-sm leading-6">{message.content}</p>
                      <time className="mt-2 block text-right text-primary-foreground/70">
                        {formatTime(message.createdAt)}
                      </time>
                    </>
                  )}
                </div>
              </article>
            ))
          )}

          {sending && (
            <div className="mx-auto flex w-full max-w-4xl items-center gap-3 text-sm text-slate-500">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-2 rounded-2xl bg-slate-50 px-4 py-3 dark:bg-zinc-900">
                <Loader2 className="h-4 w-4 animate-spin" />
                Le Mentor consulte les ressources de la classe…
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {error && (
          <p role="alert" className="mx-4 mb-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300 sm:mx-6">
            {error}
          </p>
        )}

        <form
          onSubmit={(event) => void sendMessage(event)}
          className="border-t border-slate-200/70 bg-white/80 p-3 sm:p-5 dark:border-zinc-800 dark:bg-zinc-950/80"
        >
          <p className="mx-auto mb-2 max-w-4xl text-xs text-slate-500">
            Demandez au Mentor de préparer une fiche ou un document dans sa réponse, puis exportez cette réponse en PDF ou Word.
          </p>
          <div className="mx-auto flex max-w-4xl items-end gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm focus-within:border-primary/30 focus-within:ring-2 focus-within:ring-primary/10 dark:border-zinc-700 dark:bg-zinc-900">
            <Textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Posez une question au Mentor…"
              maxLength={4000}
              rows={1}
              disabled={sending}
              className="max-h-36 min-h-11 resize-y border-0 shadow-none focus-visible:ring-0"
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void sendMessage();
                }
              }}
            />
            <Button
              type="submit"
              size="icon"
              disabled={sending || !input.trim()}
              aria-label="Envoyer au Mentor"
              className="h-10 w-10 shrink-0 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-4 w-4" />}
            </Button>
          </div>
          <p className="mx-auto mt-2 max-w-4xl text-center text-[10px] text-slate-400">
            Les réponses IA peuvent contenir des erreurs. Les liens de sources ci-dessus renvoient uniquement vers des éléments de cette classe.
          </p>
        </form>
      </main>
      {printSelection && (
        <section className="mentor-print-document hidden">
          <h1>{printSelection.title}</h1>
          <p className="mentor-print-subtitle">{classroomName} · Mentor IA · {new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date())}</p>
          {printSelection.messages.map((message) => (
            <article key={message.id} className="mentor-print-message">
              <h2>{message.role === "user" ? "Vous" : "Mentor IA"} <time>{formatTime(message.createdAt)}</time></h2>
              {message.role === "assistant" ? (
                <div className="prose max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
                </div>
              ) : (
                <p className="whitespace-pre-wrap">{message.content}</p>
              )}
              {message.role === "assistant" && message.sources.length > 0 && (
                <div className="mentor-print-sources">
                  <strong>Sources de la classe</strong>
                  <ul>{message.sources.map((source) => <li key={source.id}>{source.title}</li>)}</ul>
                </div>
              )}
            </article>
          ))}
        </section>
      )}
      <style jsx global>{`
        @media print {
          @page { margin: 18mm; }
          body * { visibility: hidden !important; }
          .mentor-print-document,
          .mentor-print-document * { visibility: visible !important; }
          .mentor-print-document {
            display: block !important;
            position: absolute;
            inset: 0;
            width: 100%;
            color: #172033 !important;
            background: #fff !important;
            font-family: Arial, sans-serif;
            font-size: 11pt;
            line-height: 1.55;
          }
          .mentor-print-document h1 {
            margin: 0 0 4pt;
            color: #312e81 !important;
            font-size: 22pt;
          }
          .mentor-print-subtitle {
            margin: 0 0 24pt;
            color: #64748b !important;
            font-size: 9pt;
          }
          .mentor-print-message {
            margin: 0 0 18pt;
            break-inside: avoid;
          }
          .mentor-print-message h2 {
            margin: 0 0 6pt;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 4pt;
            color: #4338ca !important;
            font-size: 12pt;
          }
          .mentor-print-message h2 time {
            margin-left: 6pt;
            color: #64748b !important;
            font-size: 9pt;
            font-weight: normal;
          }
          .mentor-print-sources {
            margin-top: 8pt;
            color: #475569 !important;
            font-size: 9pt;
          }
        }
      `}</style>
    </div>
  );
}
