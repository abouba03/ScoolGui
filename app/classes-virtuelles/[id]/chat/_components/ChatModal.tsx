"use client";

import React, { useState } from "react";
import ChatClient from "./ChatClient";

interface Props {
  userId: string;
  userName: string;
  classroomId: string;
  classroomName?: string;
  triggerLabel?: string;
  triggerClassName?: string;
}

export default function ChatModal({ userId, userName, classroomId, classroomName, triggerLabel = "Ouvrir le chat", triggerClassName = "" }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        className={`inline-flex items-center gap-2 px-4 py-2 rounded-md border shadow ${triggerClassName}`}
        onClick={() => setOpen(true)}
        aria-label={triggerLabel}
      >
        <span className="font-medium">{triggerLabel}</span>
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="relative w-full h-full sm:w-[90vw] sm:h-[90vh] bg-white rounded-lg shadow-xl overflow-hidden">
            <div className="absolute top-3 right-3 z-10">
              <button
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white border shadow hover:bg-slate-50"
                aria-label="Fermer le chat"
              >
                ✕
              </button>
            </div>

            <div className="h-full">
              <ChatClient
                userId={userId}
                userName={userName}
                classroomId={classroomId}
                classroomName={classroomName}
                embedded={false}
                onClose={() => setOpen(false)}
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
