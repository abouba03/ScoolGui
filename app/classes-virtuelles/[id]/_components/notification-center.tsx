"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  BookOpenCheck,
  CheckCheck,
  Clock3,
  Sparkles,
  Trophy,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/hooks/use-toast";

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  kind: "info" | "success" | "warning";
  link?: string;
  reminderId?: string;
}

const kindStyles = {
  info: "bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300",
  success: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
  warning: "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
};

const kindIcons = {
  info: <BookOpenCheck className="h-4 w-4" />,
  success: <Sparkles className="h-4 w-4" />,
  warning: <Trophy className="h-4 w-4" />,
};

export function VirtualClassNotificationCenter({
  classroomId,
  notifications: initialNotifications = [],
}: {
  classroomId: string;
  notifications?: NotificationItem[];
}) {
  const router = useRouter();
  const [notifications, setNotifications] = React.useState<NotificationItem[]>(initialNotifications);

  React.useEffect(() => {
    setNotifications(initialNotifications);
  }, [initialNotifications]);

  const unreadCount = notifications.filter((notification) => !notification.read).length;

  const markAsRead = (id: string, reminderId?: string) => {
    // Once read, a notification stays read: no toggling back to unread
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );

    const request = reminderId
      ? fetch(`/api/virtual-classrooms/${classroomId}/mentor/reminders/${reminderId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "seen" }),
        })
      : fetch(`/api/virtual-classrooms/${classroomId}/notifications`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ notificationId: id }),
        });

    void request.then((response) => {
      if (!response.ok) throw new Error("La notification n’a pas pu être mise à jour.");
    }).catch(() => {
      setNotifications((current) =>
        current.map((notification) =>
          notification.id === id ? { ...notification, read: false } : notification
        )
      );
      toast({
        title: "Mise à jour impossible",
        description: "La notification n’a pas pu être marquée comme lue.",
      });
    });
  };

  const handleOpenNotification = (notification: NotificationItem) => {
    markAsRead(notification.id, notification.reminderId);
    if (notification.link) {
      router.push(notification.link);
    }
  };

  const markAllAsRead = () => {
    setNotifications((current) => current.map((notification) => ({ ...notification, read: true })));

    void fetch(`/api/virtual-classrooms/${classroomId}/notifications`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ all: true }),
    }).then((response) => {
      if (!response.ok) throw new Error("Les notifications n’ont pas pu être mises à jour.");
    }).catch(() => {
      toast({
        title: "Mise à jour impossible",
        description: "Les notifications n’ont pas pu être marquées comme lues.",
      });
    });

    toast({
      title: "Notifications mises à jour",
      description: "Toutes vos alertes sont désormais marquées comme lues.",
      variant: "success",
      icon: <CheckCheck className="h-4 w-4" />,
    });
  };

  React.useEffect(() => {
    const refreshMentorReminders = async () => {
      try {
        const response = await fetch(`/api/virtual-classrooms/${classroomId}/mentor/reminders`);
        if (!response.ok) return;
        const data = await response.json();
        const reminderNotifications: NotificationItem[] = data.reminders.map((reminder: {
          id: string;
          title: string;
          description: string | null;
          remindAt: string;
          link: string;
          seenAt: string | null;
        }) => ({
          id: `mentor-reminder-${reminder.id}`,
          reminderId: reminder.id,
          title: reminder.title,
          description: reminder.description || "Rappel de votre plan d’étude.",
          time: new Date(reminder.remindAt).toLocaleString("fr-FR", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          }),
          read: Boolean(reminder.seenAt),
          kind: "warning",
          link: reminder.link,
        }));
        setNotifications((current) => [
          ...reminderNotifications,
          ...current.filter((notification) => !notification.reminderId),
        ]);
      } catch {
        toast({
          title: "Rappels indisponibles",
          description: "Impossible de rafraîchir les rappels pour le moment.",
        });
      }
    };

    void refreshMentorReminders();
    const intervalId = window.setInterval(() => void refreshMentorReminders(), 60_000);
    return () => window.clearInterval(intervalId);
  }, [classroomId]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Centre de notifications"
          className="relative h-10 w-10 rounded-xl border border-slate-200/80 bg-white/85 text-slate-700 shadow-sm hover:bg-white dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-slate-200"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-[360px] overflow-hidden rounded-2xl border border-slate-200 bg-white/95 p-0 shadow-[0_25px_50px_rgba(15,23,42,0.18)] backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/95"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-zinc-800">
          <div>
            <DropdownMenuLabel className="p-0 text-sm font-semibold text-slate-900 dark:text-white">
              Notifications
            </DropdownMenuLabel>
          </div>
          <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:bg-zinc-800 dark:text-slate-300">
            {unreadCount} non lues
          </span>
        </div>

        <div className="max-h-[420px] overflow-y-auto p-2">
          {notifications.length === 0 ? (
            <div className="px-3 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Aucune notification pour le moment.
            </div>
          ) : (
            notifications.map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                onSelect={(event) => {
                  event.preventDefault();
                  handleOpenNotification(notification);
                }}
                className="flex cursor-pointer flex-col items-start gap-2 rounded-xl px-3 py-3 text-left outline-none transition-colors focus:bg-slate-100 data-[state=open]:bg-slate-100 dark:focus:bg-zinc-800 dark:data-[state=open]:bg-zinc-800"
              >
                <div className="flex w-full items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-8 w-8 items-center justify-center rounded-xl ${kindStyles[notification.kind]}`}
                  >
                    {kindIcons[notification.kind]}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {notification.title}
                      </p>
                      {!notification.read && (
                        <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                      {notification.description}
                    </p>
                    <div className="mt-2 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <Clock3 className="h-3 w-3" />
                      {notification.time}
                    </div>
                  </div>
                </div>
              </DropdownMenuItem>
            ))
          )}
        </div>

        <DropdownMenuSeparator className="bg-slate-200 dark:bg-zinc-800" />

        <div className="p-2">
          <Button
            variant="secondary"
            className="w-full justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-zinc-800 dark:text-slate-200 dark:hover:bg-zinc-700"
            onClick={markAllAsRead}
          >
            <CheckCheck className="h-4 w-4" />
            Tout marquer comme lu
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
