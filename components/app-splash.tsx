"use client";

import * as React from "react";

export function AppSplash() {
  const [isVisible, setIsVisible] = React.useState(true);

  React.useEffect(() => {
    const timer = window.setTimeout(() => setIsVisible(false), 1000);
    return () => window.clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="app-splash" aria-live="polite" aria-label="Chargement de ScoolGui">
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
