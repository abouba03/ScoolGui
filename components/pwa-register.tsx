"use client";

import * as React from "react";

export function PwaRegister() {
  React.useEffect(() => {
    if (typeof window === "undefined") return;

    // Only register in production: the service worker's caching breaks
    // dev's webpack chunk hashes across rebuilds.
    if (process.env.NODE_ENV !== "production") return;

    if (!("serviceWorker" in navigator)) return;

    window.addEventListener("load", async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
        });

        if (registration.installing) {
          console.log("PWA: service worker installing");
        }
      } catch (error) {
        console.error("PWA: service worker registration failed", error);
      }
    });
  }, []);

  return null;
}
