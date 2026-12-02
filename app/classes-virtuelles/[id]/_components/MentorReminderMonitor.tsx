"use client";

import { useEffect, useRef } from "react";
import { toast } from "@/hooks/use-toast";

interface Reminder {
  id: string;
  title: string;
  description: string | null;
  remindAt: string;
  link: string;
  deliveredAt: string | null;
}

export function MentorReminderMonitor({ classroomId }: { classroomId: string }) {
  const checkingRef = useRef(false);
  const endpoint = `/api/virtual-classrooms/${classroomId}/mentor/reminders`;

  useEffect(() => {
    let active = true;

    async function checkReminders() {
      if (checkingRef.current) return;
      checkingRef.current = true;
      try {
        const response = await fetch(endpoint);
        if (!response.ok) return;
        const data = await response.json();
        const dueReminders: Reminder[] = data.reminders.filter(
          (reminder: Reminder) =>
            !reminder.deliveredAt && new Date(reminder.remindAt).getTime() <= Date.now()
        );

        for (const reminder of dueReminders) {
          if (!active) return;
          let deliveredInBrowser = false;
          if ("Notification" in window && Notification.permission === "granted") {
            try {
              const registration = await navigator.serviceWorker?.getRegistration();
              if (registration) {
                await registration.showNotification(reminder.title, {
                  body: reminder.description || "C’est le moment de reprendre votre apprentissage.",
                  icon: "/icon-192.png",
                  tag: `mentor-reminder-${reminder.id}`,
                  data: { url: reminder.link },
                });
              } else {
                new Notification(reminder.title, {
                  body: reminder.description || "C’est le moment de reprendre votre apprentissage.",
                });
              }
              deliveredInBrowser = true;
            } catch (notificationError) {
              console.error("Could not display the device reminder:", notificationError);
            }
          }

          if (!deliveredInBrowser) {
            toast({
              title: reminder.title,
              description: reminder.description || "C’est le moment de reprendre votre apprentissage.",
              icon: "⏰",
            });
          }

          const deliveredResponse = await fetch(`${endpoint}/${reminder.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "delivered" }),
          });
          if (!deliveredResponse.ok) {
            throw new Error("Le rappel a été affiché mais son état n’a pas pu être sauvegardé.");
          }
        }
      } catch (error) {
        console.error("Could not check Mentor reminders:", error);
      } finally {
        checkingRef.current = false;
      }
    }

    void checkReminders();
    const intervalId = window.setInterval(() => void checkReminders(), 30_000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [endpoint]);

  return null;
}
