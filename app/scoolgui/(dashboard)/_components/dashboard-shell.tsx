"use client";

import { Navbar } from "./navbar";

interface DashboardShellProps {
  userId?: string;
  children: React.ReactNode;
}

export const DashboardShell = ({ userId, children }: DashboardShellProps) => {
  // Sidebar is disabled entirely: no access on any page
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="fixed top-0 left-0 right-0 h-[72px] z-40 bg-transparent">
        <Navbar userId={userId} hideSidebarToggle />
      </header>

      <main className="min-h-screen pt-[72px]">
        <div className="min-h-[calc(100vh-72px)]">{children}</div>
      </main>
    </div>
  );
};
