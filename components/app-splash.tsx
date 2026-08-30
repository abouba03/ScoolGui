"use client";

import * as React from "react";

export function AppSplash() {
  // rendered only after mount to avoid hydration mismatches from browser extensions
  const [mounted, setMounted] = React.useState(false);
  const [isVisible, setIsVisible] = React.useState(true);

  React.useEffect(() => {
    setMounted(true);
    const timer = window.setTimeout(() => setIsVisible(false), 1000);
    return () => window.clearTimeout(timer);
  }, []);

  if (!mounted || !isVisible) return null;

  return (
    <div className="app-splash" aria-live="polite" aria-label="Chargement de ScoolGui" suppressHydrationWarning>
      <div className="app-splash__center">
        <div className="app-splash__logo-ring">
          <img
            src="/icon-512.png"
            alt="ScoolGui"
            className="app-splash__logo"
          />
        </div>
        <div className="app-splash__brand" aria-label="ScoolGui">
          ScoolGui
        </div>
      </div>
    </div>
  );
}
