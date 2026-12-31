"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SignIn } from "@clerk/nextjs";
import { ClauseGuardLogo } from "@/components/ClauseGuardLogo";
import {
  ShieldCheck,
  Building2,
  ArrowRight,
  AlertCircle,
  FileText,
  Users,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const isProductionEnv = process.env.NODE_ENV === "production";
  const [loadingRole, setLoadingRole] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [checkingSession, setCheckingSession] = useState<boolean>(true);

  // Check if session already exists
  useEffect(() => {
    let isMounted = true;
    async function checkCurrentSession() {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          if (data && data.is_authenticated && isMounted) {
            router.push("/");
            return;
          }
        }
      } catch {
        // Not authenticated, stay on login page
      } finally {
        if (isMounted) setCheckingSession(false);
      }
    }
    checkCurrentSession();
    return () => {
      isMounted = false;
    };
  }, [router]);

  const handleDemoSignIn = async (demoAccountId: string, roleTitle: string) => {
    if (isProductionEnv) {
      setAuthError("Role switching is managed by workspace sign-in.");
      return;
    }

    setLoadingRole(demoAccountId);
    setAuthError(null);

    try {
      const res = await fetch("/api/auth/demo-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demo_account_id: demoAccountId }),
        credentials: "include",
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const errMessage =
          res.status === 403
            ? "Role switching is managed by workspace sign-in."
            : (data && typeof data.detail === "string" && data.detail) ||
              (data && typeof data.error === "string" && data.error) ||
              "Role switching is managed by workspace sign-in.";
        setAuthError(errMessage);
        setLoadingRole(null);
        return;
      }

      // Successful sign in
      router.push("/");
    } catch (err: any) {
      setAuthError(err.message || "Failed to connect to authentication server.");
      setLoadingRole(null);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center">
        <div className="flex items-center gap-3 text-stone-500 font-mono text-xs">
          <div className="w-4 h-4 border-2 border-stone-300 border-t-[#09090B] rounded-full animate-spin" />
          <span>Verifying session security...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex flex-col lg:flex-row">
      {/* Left Column (50% on desktop): Login Form & Instant Role Sign-In */}
      <div className="flex-1 flex flex-col justify-between px-6 py-10 sm:px-12 lg:px-16 xl:px-24">
        <div>
          {/* Logo & Product Name */}
          <div className="flex flex-col items-start gap-1.5 mb-10">
            <div className="flex items-center gap-2.5 flex-wrap">
              <ClauseGuardLogo size="md" variant="light" showSubtitle={false} />
              <span className="text-[9px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-stone-200/80 text-stone-700 font-mono">
                ENTERPRISE
              </span>
            </div>
            <p className="text-[11px] text-stone-500 tracking-wide font-sans">
              Commercial Construction Governance
            </p>
          </div>

          {/* Headline */}
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#09090B] tracking-tight">
              Sign in to Commercial Workspace
            </h1>
            <p className="text-sm text-stone-600 mt-2 leading-relaxed max-w-md">
              Enterprise contract risk governance, AI-assisted pushback amendments, and Maker-Checker commercial controls.
            </p>
          </div>

          {/* Authentication Alert Display */}
          {authError && (
            <div
              role="alert"
              className="mb-6 p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FCA5A5] flex items-start gap-3 text-xs text-[#991B1B]"
            >
              <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
              <div className="flex-1 leading-relaxed">
                <strong className="font-semibold block mb-0.5">Authentication Notice:</strong>
                {authError}
              </div>
            </div>
          )}

          {/* Clerk Authentication */}
          <div className="mb-8">
            <SignIn
              routing="hash"
              forceRedirectUrl="/"
              appearance={{
                elements: {
                  rootBox: "w-full",
                  cardBox: "w-full shadow-xs border border-stone-200 rounded-xl",
                  card: "w-full bg-white shadow-none rounded-xl p-5",
                  headerTitle: "text-base font-bold text-[#09090B]",
                  headerSubtitle: "text-xs text-stone-500",
                  socialButtonsBlockButton:
                    "border border-stone-200 bg-white hover:bg-stone-50 text-[#09090B] text-xs font-medium rounded-md",
                  formFieldLabel: "text-[11px] font-medium text-stone-700",
                  formFieldInput:
                    "text-xs px-3 py-2 rounded-md border border-stone-300 bg-white text-[#09090B] focus:border-[#09090B]",
                  formButtonPrimary:
                    "bg-[#09090B] hover:bg-stone-800 text-white text-xs font-semibold rounded-md py-2 shadow-none",
                  footerActionLink: "text-[#B45309] hover:text-[#92400E] font-semibold",
                },
              }}
            />
          </div>

          {/* Active Role-Based Workspace Access */}
          {isProductionEnv ? (
            <div className="rounded-xl border border-stone-200 bg-white p-4 text-xs text-stone-600 flex items-center justify-between gap-3">
              <p className="leading-relaxed">
                Workspace access and roles are assigned by your organization&apos;s identity provider.
              </p>
              <button
                type="button"
                onClick={() => router.push("/")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#09090B] text-white font-mono text-[11px] font-semibold hover:bg-stone-800 transition-colors shrink-0"
              >
                <span>Workspace Preview</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#09090B] font-mono uppercase tracking-wide">
                  Role-Based Workspace Access
                </span>
                <span className="text-[10px] text-stone-500">
                  (Local development demo roles)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Role 1: Commercial Director */}
                <button
                  type="button"
                  disabled={loadingRole !== null}
                  onClick={() => handleDemoSignIn("demo_director", "Commercial Director")}
                  className="text-left p-4 rounded-xl border border-stone-200 bg-white hover:border-[#B45309] hover:shadow-sm transition-all group relative overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-md bg-[#09090B] text-white flex items-center justify-center text-xs">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#EAB308]" />
                      </span>
                      <span className="text-xs font-bold text-[#09090B] font-mono">
                        Continue as Commercial Director
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-[#B45309] group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <p className="text-[11px] text-stone-500 leading-snug">
                    Full executive authority: Maker-Checker approval, custom redlines, and brief transmittal dispatch.
                  </p>
                  {loadingRole === "demo_director" && (
                    <div className="absolute inset-0 bg-white/80 backdrop-blur-xs flex items-center justify-center">
                      <div className="w-4 h-4 border-2 border-stone-300 border-t-[#09090B] rounded-full animate-spin" />
                    </div>
                  )}
                </button>

                {/* Role 2: Quantity Surveyor */}
                <button
                  type="button"
                  disabled={loadingRole !== null}
                  onClick={() => handleDemoSignIn("demo_qs", "Quantity Surveyor")}
                  className="text-left p-4 rounded-xl border border-stone-200 bg-white hover:border-[#B45309] hover:shadow-sm transition-all group relative overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-md bg-stone-100 text-stone-800 flex items-center justify-center text-xs">
                        <Users className="w-3.5 h-3.5 text-stone-600" />
                      </span>
                      <span className="text-xs font-bold text-[#09090B] font-mono">
                        Continue as Quantity Surveyor
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-[#B45309] group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <p className="text-[11px] text-stone-500 leading-snug">
                    Maker auditing: provisions analysis, Schedule of Values billing audit, and director escalation.
                  </p>
                  {loadingRole === "demo_qs" && (
                    <div className="absolute inset-0 bg-white/80 backdrop-blur-xs flex items-center justify-center">
                      <div className="w-4 h-4 border-2 border-stone-300 border-t-[#09090B] rounded-full animate-spin" />
                    </div>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="mt-12 pt-6 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4 text-xs text-stone-500 font-mono">
          <span>ContractOps v2.4 Enterprise Assurance</span>
          <span>Tenant Boundary Isolated</span>
        </div>
      </div>

      {/* Right Column (50% on desktop): Deep Obsidian Showcase */}
      <div className="flex-1 bg-[#09090B] text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-stone-800 relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#B45309]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-900 border border-stone-800 text-[11px] font-mono text-stone-300 mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>Commercial Defense Architecture</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-4">
            Defend Subcontractor Margins Before Signing
          </h2>
          <p className="text-stone-400 text-sm leading-relaxed max-w-lg mb-12">
            Automate tender contract reviews against strict company playbooks. Protect cash flow with mathematical audit assurance and automated redlines.
          </p>

          {/* Three Feature Highlights */}
          <div className="space-y-6 max-w-lg">
            <div className="flex items-start gap-4">
              <div className="w-9 h-9 rounded-lg bg-stone-900 border border-stone-800 flex items-center justify-center shrink-0 mt-0.5">
                <FileText className="w-4 h-4 text-[#F59E0B]" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white font-mono">
                  Document Integrity Verification
                </h3>
                <p className="text-xs text-stone-400 mt-1 leading-relaxed">
                  Cryptographic SHA-256 document hashing verifies tamper-evident contract state across the project lifecycle.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-9 h-9 rounded-lg bg-stone-900 border border-stone-800 flex items-center justify-center shrink-0 mt-0.5">
                <Building2 className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white font-mono">
                  Tenant-Isolated Workspace Governance
                </h3>
                <p className="text-xs text-stone-400 mt-1 leading-relaxed">
                  Dedicated organization boundaries enforce zero cross-tenant leakage for tender bids, riders, and pay applications.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-9 h-9 rounded-lg bg-stone-900 border border-stone-800 flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white font-mono">
                  RBAC Maker-Checker Controls
                </h3>
                <p className="text-xs text-stone-400 mt-1 leading-relaxed">
                  Separation of duties ensures estimator and QS provisions require commercial director sign-off before transmittal dispatch.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Metrics Strip */}
        <div className="mt-12 pt-6 border-t border-stone-800/80 grid grid-cols-3 gap-4 font-mono relative z-10">
          <div>
            <span className="text-xl font-bold text-white tabular-nums">4</span>
            <span className="block text-[10px] text-stone-500 uppercase tracking-wide mt-0.5">
              Workflows
            </span>
          </div>
          <div>
            <span className="text-xl font-bold text-white tabular-nums">100%</span>
            <span className="block text-[10px] text-stone-500 uppercase tracking-wide mt-0.5">
              Audit Trail
            </span>
          </div>
          <div>
            <span className="text-xl font-bold text-white tabular-nums">SHA-256</span>
            <span className="block text-[10px] text-stone-500 uppercase tracking-wide mt-0.5">
              Integrity
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
