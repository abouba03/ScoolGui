"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { MessageCircle, Heart, Send, Loader2, MessageSquareReply, ArrowDownWideNarrow, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface Comment {
  id: string;
  content: string;
  parentId: string | null;
  createdAt: string;
  userId: string;
  user: { firstName: string | null; lastName: string | null; image: string | null };
  likeCount: number;
  replyCount: number;
  likedByMe: boolean;
}

interface ExerciseDiscussionProps {
  classroomId: string;
  exerciseId: string;
  signedIn: boolean;
}

function displayName(comment: Comment) {
  const name = `${comment.user.firstName ?? ""} ${comment.user.lastName ?? ""}`.trim();
  return name || "Membre de la classe";
}

function initials(comment: Comment) {
  const name = displayName(comment);
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase() ?? "")
    .join("");
}

function timeAgo(value: string) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return "à l’instant";
  if (seconds < 3600) return `il y a ${Math.floor(seconds / 60)} min`;
  if (seconds < 86400) return `il y a ${Math.floor(seconds / 3600)} h`;
  return new Date(value).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

export default function ExerciseDiscussion({
  classroomId,
  exerciseId,
  signedIn,
}: ExerciseDiscussionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [content, setContent] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [sort, setSort] = useState<"popular" | "recent">("popular");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [likingCommentId, setLikingCommentId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const endpoint = `/api/virtual-classrooms/${classroomId}/exercices/${exerciseId}/comments`;

  const loadComments = useCallback(async () => {
    if (!signedIn) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetch(endpoint);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de charger les commentaires.");
      setComments(data.comments);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Impossible de charger les commentaires.");
    } finally {
      setLoading(false);
    }
  }, [endpoint, signedIn]);

  useEffect(() => {
    void loadComments();
  }, [loadComments]);

  const threads = useMemo(() => {
    const roots = comments.filter((comment) => comment.parentId === null);
    return roots
      .map((root) => ({
        ...root,
        replies: comments.filter((comment) => comment.parentId === root.id),
      }))
      .sort((a, b) =>
        sort === "popular"
          ? b.likeCount - a.likeCount || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [comments, sort]);

  async function submitComment(event: FormEvent, parentId?: string) {
    event.preventDefault();
    const value = parentId ? replyContent : content;
    if (!value.trim()) return;

    setPosting(true);
    setError(null);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: value, ...(parentId ? { parentId } : {}) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible de publier le commentaire.");
      setComments((current) => [...current, data.comment]);
      if (parentId) {
        setReplyContent("");
        setReplyingTo(null);
      } else {
        setContent("");
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Impossible de publier le commentaire.");
    } finally {
      setPosting(false);
    }
  }

  async function toggleLike(commentId: string) {
    if (likingCommentId) return;
    setError(null);
    setLikingCommentId(commentId);
    try {
      const response = await fetch(`${endpoint}/${commentId}/like`, { method: "PATCH" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Impossible d’actualiser le like.");
      setComments((current) =>
        current.map((comment) =>
          comment.id === commentId
            ? { ...comment, likedByMe: data.likedByMe, likeCount: data.likeCount }
            : comment
        )
      );
    } catch (likeError) {
      setError(likeError instanceof Error ? likeError.message : "Impossible d’actualiser le like.");
    } finally {
      setLikingCommentId(null);
    }
  }

  function renderComment(comment: Comment, isReply = false) {
    return (
      <article
        key={comment.id}
        className={`rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/60 ${
          isReply ? "ml-4 border-l-2 border-l-primary/25 sm:ml-10" : ""
        }`}
      >
        <div className="flex items-start gap-3">
          {comment.user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={comment.user.image} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
              {initials(comment)}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-sm font-bold text-slate-900 dark:text-white">{displayName(comment)}</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">{timeAgo(comment.createdAt)}</span>
            </div>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700 dark:text-slate-200">
              {comment.content}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={likingCommentId === comment.id}
                aria-pressed={comment.likedByMe}
                onClick={() => void toggleLike(comment.id)}
                className={`h-8 rounded-full px-3 text-xs ${comment.likedByMe ? "text-rose-600 hover:text-rose-700" : "text-slate-600 dark:text-slate-300"}`}
              >
                <Heart className={`mr-1.5 h-4 w-4 ${comment.likedByMe ? "fill-current" : ""}`} />
                {comment.likeCount}
                <span className="sr-only"> J’aime</span>
              </Button>
              {!isReply && signedIn && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setReplyingTo(replyingTo === comment.id ? null : comment.id);
                    setReplyContent("");
                  }}
                  className="h-8 rounded-full px-3 text-xs text-slate-600 dark:text-slate-300"
                >
                  <MessageSquareReply className="mr-1.5 h-4 w-4" />
                  Répondre
                </Button>
              )}
            </div>

            {replyingTo === comment.id && (
              <form onSubmit={(event) => void submitComment(event, comment.id)} className="mt-3 space-y-2">
                <Textarea
                  value={replyContent}
                  onChange={(event) => setReplyContent(event.target.value)}
                  placeholder={`Répondre à ${displayName(comment)}…`}
                  maxLength={2000}
                  rows={3}
                  required
                  className="resize-y rounded-xl bg-background"
                />
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setReplyingTo(null)}>
                    Annuler
                  </Button>
                  <Button type="submit" size="sm" disabled={posting || !replyContent.trim()}>
                    {posting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                    Répondre
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <section
      aria-labelledby="exercise-discussion-title"
      className="mt-8 overflow-hidden rounded-[26px] border border-slate-200/80 bg-white/75 shadow-[0_16px_40px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/70"
    >
      <header className="flex flex-col gap-4 border-b border-slate-200/70 p-5 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div>
            <h2 id="exercise-discussion-title" className="text-lg font-black text-slate-900 dark:text-white">
              Discussion de l’exercice
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Posez une question, partagez une idée ou aidez un camarade.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <MessageCircle className="h-4 w-4" />
          {comments.length} commentaire{comments.length === 1 ? "" : "s"}
        </div>
      </header>

      <div className="space-y-5 p-4 sm:p-6">
        {signedIn ? (
          <form onSubmit={(event) => void submitComment(event)} className="rounded-2xl bg-slate-50 p-4 dark:bg-zinc-900/70">
            <label htmlFor="exercise-comment" className="mb-2 block text-sm font-bold text-slate-800 dark:text-slate-100">
              Ajouter un commentaire
            </label>
            <Textarea
              id="exercise-comment"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Que souhaitez-vous partager avec la classe ?"
              maxLength={2000}
              rows={4}
              required
              className="resize-y rounded-xl bg-white dark:bg-zinc-950"
            />
            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs text-slate-500">{content.length}/2000 caractères</span>
              <Button type="submit" disabled={posting || !content.trim()} className="rounded-xl">
                {posting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                Publier
              </Button>
            </div>
          </form>
        ) : (
          <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-zinc-900 dark:text-slate-300">
            Connectez-vous avec un compte membre de cette classe pour participer à la discussion.
          </p>
        )}

        {error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </p>
        )}

        <div className="flex flex-col gap-3 border-b border-slate-200/70 pb-4 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Commentaires <span className="text-slate-500">({comments.length})</span>
          </h3>
          <div className="flex gap-2">
            <Button
              type="button"
              variant={sort === "popular" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setSort("popular")}
              className="rounded-full"
            >
              <Sparkles className="mr-1.5 h-4 w-4" />
              Populaires
            </Button>
            <Button
              type="button"
              variant={sort === "recent" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setSort("recent")}
              className="rounded-full"
            >
              <ArrowDownWideNarrow className="mr-1.5 h-4 w-4" />
              Récents
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" />
            Chargement de la discussion…
          </div>
        ) : threads.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center dark:border-zinc-700">
            <MessageCircle className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">Pas encore de commentaire</p>
            <p className="mt-1 text-xs text-slate-500">Soyez le premier à lancer la discussion.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {threads.map((thread) => (
              <div key={thread.id} className="space-y-3">
                {renderComment(thread)}
                {thread.replies.length > 0 && (
                  <div className="space-y-3">
                    {thread.replies.map((reply) => renderComment(reply, true))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
