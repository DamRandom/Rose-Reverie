"use client";

import React from "react";
import Link from "next/link";
import { ShieldAlert, ArrowRight, ArrowLeft } from "lucide-react";

interface AdminDemoGateProps {
  onEnter: () => void;
}

/**
 * DEMO_ONLY administrative access gate.
 * FUTURE_INTEGRATION: Replace with real server-verified authentication & RBAC
 * (e.g. NextAuth / Clerk / Supabase Auth + admin role check) before production.
 */
export default function AdminDemoGate({ onEnter }: AdminDemoGateProps) {
  return (
    <div className="min-h-[100svh] flex items-center justify-center px-4 sm:px-6 py-10 sm:py-16 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(166,101,101,0.08) 0%, transparent 65%)",
        }}
      />

      <div className="glass-panel rounded-3xl p-6 sm:p-12 max-w-lg w-full relative z-10 flex flex-col gap-5 sm:gap-6">
        <div className="flex items-center gap-3">
          <span
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full font-sans text-[0.65rem] uppercase tracking-[0.22em]"
            style={{
              background: "rgba(166,101,101,0.14)",
              border: "1px solid rgba(166,101,101,0.3)",
              color: "var(--color-primary-text)",
            }}
          >
            <ShieldAlert size={13} aria-hidden="true" />
            Demo Access Only
          </span>
        </div>

        <div>
          <p
            className="font-serif text-3xl sm:text-4xl font-light"
            style={{ color: "var(--color-fg)" }}
          >
            Rosé{" "}
            <em className="text-gradient not-italic italic">Reverie</em>
          </p>
          <p
            className="font-sans text-xs uppercase tracking-[0.25em] mt-2"
            style={{ color: "var(--color-primary-text)" }}
          >
            Salon Operations Dashboard
          </p>
        </div>

        <p
          className="font-sans text-sm leading-relaxed"
          style={{ color: "var(--color-muted)" }}
        >
          This administrative workspace demonstrates appointment management,
          manual bookings, rescheduling, and calendar controls backed by local
          browser storage.
        </p>

        <div
          className="rounded-2xl p-4 font-sans text-xs leading-relaxed"
          style={{
            background: "rgba(24,37,38,0.55)",
            border: "1px solid var(--color-border)",
            color: "var(--color-muted)",
          }}
        >
          <strong style={{ color: "var(--color-fg)" }}>
            Not Production Authentication:
          </strong>{" "}
          No backend auth or credentials are used in demo mode. All changes
          share the same local browser state as the public booking form and can
          be reset at any time.
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
          <button type="button" onClick={onEnter} className="btn-primary">
            Enter Admin Demo
            <ArrowRight size={14} aria-hidden="true" />
          </button>

          <Link
            href="/"
            className="btn-ghost text-center"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            Back to Website
          </Link>
        </div>
      </div>
    </div>
  );
}
