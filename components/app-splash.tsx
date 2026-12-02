"use client";

import * as React from "react";

export function AppSplash() {
  const [mounted, setMounted] = React.useState(false);
  const [isVisible, setIsVisible] = React.useState(true);

  React.useEffect(() => {
    setMounted(true);
    const timer = window.setTimeout(() => setIsVisible(false), 1500);
    return () => window.clearTimeout(timer);
  }, []);

  if (!mounted || !isVisible) return null;

  return (
    <div className="app-splash" aria-live="polite" aria-label="Chargement de ScoolGui" suppressHydrationWarning>
      <div className="app-splash__content">
        <div className="app-splash__logo-wrap" aria-label="ScoolGui">
          <img src="/favicon.png" alt="ScoolGui" className="app-splash__logo" />
        </div>

        <div className="app-splash__brand" aria-label="ScoolGui">
          <span>Scool</span>
          <span className="app-splash__brand-accent">Gui</span>
        </div>

        <p className="app-splash__subtitle">Votre espace d’apprentissage</p>

        <div className="app-splash__loader" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}
