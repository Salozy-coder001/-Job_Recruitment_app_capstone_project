import React from "react";
import { Navbar } from "../components/Navbar";

export function MainLayout({ children }) {
  return (
    <div className="min-h-screen min-h-dvh flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 min-w-0">{children}</main>
      <footer className="border-t border-slate-200 bg-white px-3 py-6 text-center text-xs text-slate-500">
        TalentBridge — AI-Powered Job Recruitment &amp; Career Ecosystem
      </footer>
    </div>
  );
}
