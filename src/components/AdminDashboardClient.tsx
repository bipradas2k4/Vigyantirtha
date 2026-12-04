"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Copy,
  Download,
  FileSpreadsheet,
  Filter,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  Search,
  Shield,
  Users,
  X,
} from "lucide-react";
import type { AdminRegistrationRecord } from "@/app/api/admin/registrations/route";
import { formatInrFromPaise } from "@/lib/pricing";

interface DashboardKpis {
  totalRegistrations: number;
  totalPaidStudents: number;
  pendingPayments: number;
  pendingOfflineDiscussions: number;
  failedPayments: number;
  totalCollectedRevenuePaise: number;
  excelFailedCount: number;
}

interface AuditLogEntry {
  id: string;
  action: string;
  target_type: string | null;
  target_id: string | null;
  ip_address: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

function getCookieValue(name: string): string {
  if (typeof document === "undefined") return "";
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=")[1] || "") : "";
}

const STATUS_BADGES: Record<string, string> = {
  paid: "bg-[#6B9B72]/15 text-[#2D5E34] border-[#6B9B72]/35",
  pending: "bg-[#F3CB68]/30 text-[#7A5700] border-[#F3CB68]",
  failed: "bg-[#E35D5B]/15 text-[#9F2B2B] border-[#E35D5B]/40",
  refunded: "bg-slate-200 text-slate-700 border-slate-300",
};

export function AdminDashboardClient({
  adminName,
  initialHasMfa,
}: {
  adminName: string;
  initialHasMfa: boolean;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"overview" | "security">(
    "overview"
  );
  const [kpis, setKpis] = useState<DashboardKpis | null>(null);
  const [registrations, setRegistrations] = useState<AdminRegistrationRecord[]>(
    []
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [boardFilter, setBoardFilter] = useState("");
  const [standardFilter, setStandardFilter] = useState("");
  const [modeFilter, setModeFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");

  // Selected student modal
  const [selectedRecord, setSelectedRecord] =
    useState<AdminRegistrationRecord | null>(null);
  const [offlineFeeInput, setOfflineFeeInput] = useState("");
  const [statusInput, setStatusInput] = useState("");
  const [savingRecord, setSavingRecord] = useState(false);

  // Excel sync state
  const [syncingExcel, setSyncingExcel] = useState(false);

  // MFA enrollment state
  const [hasMfa, setHasMfa] = useState(initialHasMfa);
  const [mfaSetup, setMfaSetup] = useState<{
    factorId: string;
    qrCode: string;
    secret: string;
  } | null>(null);
  const [mfaVerifyCode, setMfaVerifyCode] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set("q", searchQuery.trim());
      if (boardFilter) params.set("board", boardFilter);
      if (standardFilter) params.set("standard", standardFilter);
      if (modeFilter) params.set("learningMode", modeFilter);
      if (paymentFilter) params.set("paymentStatus", paymentFilter);

      const res = await fetch(`/api/admin/registrations?${params.toString()}`, {
        cache: "no-store",
      });

      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const data = (await res.json()) as {
        ok: boolean;
        error?: string;
        kpis?: DashboardKpis;
        registrations?: AdminRegistrationRecord[];
        auditLogs?: AuditLogEntry[];
      };

      if (!res.ok || !data.ok) {
        setError(data.error || "Could not load dashboard data.");
        return;
      }

      setKpis(data.kpis || null);
      setRegistrations(data.registrations || []);
      setAuditLogs(data.auditLogs || []);
    } catch {
      setError("Network error loading records.");
    } finally {
      setLoading(false);
    }
  }, [
    searchQuery,
    boardFilter,
    standardFilter,
    modeFilter,
    paymentFilter,
    router,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchData]);

  function openDetailsModal(record: AdminRegistrationRecord) {
    setSelectedRecord(record);
    setOfflineFeeInput(
      record.course_fee_paise ? String(record.course_fee_paise / 100) : ""
    );
    setStatusInput(record.registration_status);
  }

  async function handleSaveRecordUpdates(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedRecord) return;

    setSavingRecord(true);
    try {
      const payload: Record<string, unknown> = {
        registrationStatus: statusInput,
      };
      if (
        selectedRecord.learning_mode === "offline" &&
        offlineFeeInput.trim() !== "" &&
        selectedRecord.payment_status !== "paid"
      ) {
        const feeVal = Number(offlineFeeInput);
        if (Number.isNaN(feeVal) || feeVal <= 0) {
          setToast("Please enter a valid positive fee amount in INR.");
          setSavingRecord(false);
          return;
        }
        payload.assignedFeeRupees = feeVal;
      }

      const res = await fetch(`/api/admin/registrations/${selectedRecord.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": getCookieValue("vt_admin_csrf"),
        },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setToast(data.error || "Could not update student record.");
        return;
      }

      setToast("Student record updated & Excel synced.");
      setSelectedRecord(null);
      await fetchData();
    } catch {
      setToast("Network error updating student record.");
    } finally {
      setSavingRecord(false);
    }
  }

  async function handleRetryExcelSync() {
    setSyncingExcel(true);
    try {
      const res = await fetch("/api/admin/export/sync", {
        method: "POST",
        headers: {
          "x-csrf-token": getCookieValue("vt_admin_csrf"),
        },
      });
      const data = (await res.json()) as {
        ok: boolean;
        count?: number;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setToast(data.error || "Excel sync failed.");
        return;
      }
      setToast(`Master Excel synced (${data.count || 0} records).`);
      await fetchData();
    } finally {
      setSyncingExcel(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  async function handleStartMfaEnrollment() {
    const res = await fetch("/api/admin/mfa", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-csrf-token": getCookieValue("vt_admin_csrf"),
      },
      body: JSON.stringify({ action: "enroll" }),
    });
    const data = (await res.json()) as {
      ok: boolean;
      factorId?: string;
      qrCode?: string;
      secret?: string;
      error?: string;
    };
    if (!res.ok || !data.ok || !data.factorId || !data.qrCode || !data.secret) {
      setToast(data.error || "Could not start MFA enrollment.");
      return;
    }
    setMfaSetup({
      factorId: data.factorId,
      qrCode: data.qrCode,
      secret: data.secret,
    });
  }

  async function handleVerifyMfaEnrollment(e: React.FormEvent) {
    e.preventDefault();
    if (!mfaSetup) return;
    const res = await fetch("/api/admin/mfa", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-csrf-token": getCookieValue("vt_admin_csrf"),
      },
      body: JSON.stringify({
        action: "verify",
        factorId: mfaSetup.factorId,
        code: mfaVerifyCode.trim(),
      }),
    });
    const data = (await res.json()) as { ok: boolean; error?: string };
    if (!res.ok || !data.ok) {
      setToast(data.error || "Invalid authenticator code.");
      return;
    }
    setHasMfa(true);
    setMfaSetup(null);
    setMfaVerifyCode("");
    setToast("Two-Factor Authentication enabled!");
    await fetchData();
  }

  const filteredExportUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (boardFilter) params.set("board", boardFilter);
    if (standardFilter) params.set("standard", standardFilter);
    if (modeFilter) params.set("learningMode", modeFilter);
    if (paymentFilter) params.set("paymentStatus", paymentFilter);
    const qs = params.toString();
    return qs
      ? `/api/admin/export/excel?${qs}`
      : "/api/admin/export/excel";
  }, [searchQuery, boardFilter, standardFilter, modeFilter, paymentFilter]);

  return (
    <div className="min-h-screen bg-[#F5F7F6] text-[#14253D]">
      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        {/* Left Sidebar (Donezo-inspired clean navigation) */}
        <aside className="flex flex-col justify-between border-b border-slate-200 bg-white px-5 py-5 lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r">
          <div>
            <div className="flex items-center gap-3 pb-6">
              <div className="relative h-11 w-11 shrink-0">
                <Image
                  src="/images/logo.png"
                  alt="Vigyan Tirtha Logo"
                  fill
                  sizes="44px"
                  className="object-contain"
                />
              </div>
              <div>
                <p className="font-heading text-base font-extrabold leading-tight text-[#14253D]">
                  Vigyan Tirtha
                </p>
                <p className="text-[11px] font-bold text-[#6B9B72]">
                  Admin Portal
                </p>
              </div>
            </div>

            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              Menu
            </p>
            <nav className="space-y-1">
              <button
                type="button"
                onClick={() => setActiveTab("overview")}
                className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
                  activeTab === "overview"
                    ? "bg-[#1B5E3A] text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard &amp; Students
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("overview");
                  setModeFilter("offline");
                  setPaymentFilter("pending");
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-100"
              >
                <span className="flex items-center gap-2.5">
                  <Users className="h-4 w-4" />
                  Offline Discussions
                </span>
                {kpis && kpis.pendingOfflineDiscussions > 0 && (
                  <span className="rounded-full bg-[#F3CB68] px-2 py-0.5 text-xs font-extrabold text-[#14253D]">
                    {kpis.pendingOfflineDiscussions}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("security")}
                className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
                  activeTab === "security"
                    ? "bg-[#1B5E3A] text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Shield className="h-4 w-4" />
                Security &amp; Audit Logs
              </button>
            </nav>
          </div>

          <div className="mt-6 space-y-3 border-t border-slate-200 pt-4">
            <div className="flex items-center gap-2.5 rounded-2xl bg-[#FFF8F0] p-2.5">
              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#6B9B72]">
                <Image
                  src="/images/instructor.png"
                  alt={adminName}
                  fill
                  sizes="40px"
                  className="object-cover object-top scale-110"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-[#14253D]">
                  {adminName}
                </p>
                <p className="text-[11px] font-bold text-[#6B9B72]">
                  Verified Administrator
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-extrabold text-slate-600 transition hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-5 sm:p-7">
          {toast && (
            <div className="mb-4 flex items-center justify-between rounded-2xl border border-[#6B9B72]/50 bg-[#EBF5ED] px-4 py-3 text-sm font-bold text-[#22542B]">
              <span>{toast}</span>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="cursor-pointer text-[#22542B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-800">
              {error}
            </div>
          )}

          {/* Header Bar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-heading text-2xl font-extrabold text-[#14253D] sm:text-3xl">
                {activeTab === "overview"
                  ? "Admission Dashboard"
                  : "Security & Audit Logs"}
              </h1>
              <p className="text-xs font-semibold text-slate-500">
                Vigyan Tirtha Science Academy &bull; Real-time Supabase &amp;
                Razorpay records
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleRetryExcelSync}
                disabled={syncingExcel}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-extrabold text-[#14253D] shadow-2xs hover:bg-slate-50 disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${syncingExcel ? "animate-spin" : ""}`}
                />
                {syncingExcel ? "Syncing..." : "Sync Excel"}
              </button>

              <a
                href="/api/admin/export/excel"
                className="inline-flex items-center gap-2 rounded-full bg-[#1B5E3A] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#154A2D]"
              >
                <FileSpreadsheet className="h-4 w-4" />
                DOWNLOAD STUDENT EXCEL
              </a>

              {(searchQuery ||
                boardFilter ||
                standardFilter ||
                modeFilter ||
                paymentFilter) && (
                <a
                  href={filteredExportUrl}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#6B9B72] bg-[#6B9B72]/10 px-4 py-2 text-xs font-extrabold text-[#1B5E3A] hover:bg-[#6B9B72]/20"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Filtered
                </a>
              )}
            </div>
          </div>

          {activeTab === "overview" ? (
            <>
              {/* KPI Grid (Donezo style) */}
              <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-6">
                <div className="rounded-2xl bg-gradient-to-br from-[#14452B] to-[#237A4B] p-4 text-white shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white/85">
                      Total Registrations
                    </span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 font-heading text-3xl font-extrabold">
                    {kpis?.totalRegistrations ?? "—"}
                  </p>
                  <p className="mt-1 text-[11px] text-white/75">
                    All submitted students
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                  <span className="text-xs font-bold text-slate-500">
                    Total Paid Students
                  </span>
                  <p className="mt-3 font-heading text-3xl font-extrabold text-[#1B5E3A]">
                    {kpis?.totalPaidStudents ?? "—"}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-slate-400">
                    Verified admissions
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                  <span className="text-xs font-bold text-slate-500">
                    Pending Payments
                  </span>
                  <p className="mt-3 font-heading text-3xl font-extrabold text-amber-600">
                    {kpis?.pendingPayments ?? "—"}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-slate-400">
                    Fee assigned, unpaid
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                  <span className="text-xs font-bold text-slate-500">
                    Offline Discussions
                  </span>
                  <p className="mt-3 font-heading text-3xl font-extrabold text-[#7298B5]">
                    {kpis?.pendingOfflineDiscussions ?? "—"}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-slate-400">
                    Shantipur fee pending
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                  <span className="text-xs font-bold text-slate-500">
                    Failed Payments
                  </span>
                  <p className="mt-3 font-heading text-3xl font-extrabold text-rose-600">
                    {kpis?.failedPayments ?? "—"}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-slate-400">
                    Needs follow-up
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                  <span className="text-xs font-bold text-slate-500">
                    Collected Revenue
                  </span>
                  <p className="mt-3 font-heading text-2xl font-extrabold text-[#14253D]">
                    {kpis
                      ? formatInrFromPaise(kpis.totalCollectedRevenuePaise)
                      : "—"}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-slate-400">
                    Verified Razorpay INR
                  </p>
                </div>
              </div>

              {kpis && kpis.excelFailedCount > 0 && (
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-900">
                  <span className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    {kpis.excelFailedCount} registration(s) pending Excel
                    workbook sync. Click Sync Excel to update the Storage
                    workbook.
                  </span>
                  <button
                    type="button"
                    onClick={handleRetryExcelSync}
                    className="cursor-pointer rounded-lg bg-amber-600 px-3 py-1.5 text-white hover:bg-amber-700"
                  >
                    Retry Sync Now
                  </button>
                </div>
              )}

              {/* Search & Filter Bar */}
              <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-6">
                  <div className="relative md:col-span-2">
                    <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search name, Registration ID, or mobile..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs font-semibold text-[#14253D] focus:border-[#6B9B72] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <select
                    value={boardFilter}
                    onChange={(e) => setBoardFilter(e.target.value)}
                    aria-label="Filter by Board"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-[#14253D]"
                  >
                    <option value="">All Boards</option>
                    <option value="CBSE">CBSE</option>
                    <option value="ICSE">ICSE</option>
                  </select>

                  <select
                    value={standardFilter}
                    onChange={(e) => setStandardFilter(e.target.value)}
                    aria-label="Filter by Standard"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-[#14253D]"
                  >
                    <option value="">All Standards</option>
                    <option value="Class 5">Class 5</option>
                    <option value="Class 6">Class 6</option>
                    <option value="Class 7">Class 7</option>
                    <option value="Class 8">Class 8</option>
                    <option value="Class 9">Class 9</option>
                    <option value="Class 10">Class 10</option>
                  </select>

                  <select
                    value={modeFilter}
                    onChange={(e) => setModeFilter(e.target.value)}
                    aria-label="Filter by Mode"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-[#14253D]"
                  >
                    <option value="">Online &amp; Offline</option>
                    <option value="online">Online Classes</option>
                    <option value="offline">Offline Home Tuition</option>
                  </select>

                  <select
                    value={paymentFilter}
                    onChange={(e) => setPaymentFilter(e.target.value)}
                    aria-label="Filter by Payment Status"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-[#14253D]"
                  >
                    <option value="">All Payment Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="failed">Failed</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>

                {(searchQuery ||
                  boardFilter ||
                  standardFilter ||
                  modeFilter ||
                  paymentFilter) && (
                  <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1 font-semibold">
                      <Filter className="h-3.5 w-3.5" />
                      Showing {registrations.length} matching registration(s)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setBoardFilter("");
                        setStandardFilter("");
                        setModeFilter("");
                        setPaymentFilter("");
                      }}
                      className="cursor-pointer font-bold text-[#1B5E3A] hover:underline"
                    >
                      Clear Filters
                    </button>
                  </div>
                )}
              </div>

              {/* Student Management Table */}
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[920px] text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-4 py-3.5">Registration ID</th>
                        <th className="px-4 py-3.5">Student &amp; Parent</th>
                        <th className="px-4 py-3.5">Course</th>
                        <th className="px-4 py-3.5">Mode &amp; Location</th>
                        <th className="px-4 py-3.5">Fee / Final</th>
                        <th className="px-4 py-3.5">Payment</th>
                        <th className="px-4 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {loading ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="px-4 py-10 text-center text-sm font-semibold text-slate-400"
                          >
                            Loading student registrations...
                          </td>
                        </tr>
                      ) : registrations.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="px-4 py-10 text-center text-sm font-semibold text-slate-400"
                          >
                            No student registrations match the current filters.
                          </td>
                        </tr>
                      ) : (
                        registrations.map((r) => (
                          <tr
                            key={r.id}
                            className="transition hover:bg-[#FFF8F0]/50"
                          >
                            <td className="px-4 py-3.5 font-mono font-bold text-[#14253D]">
                              <div>{r.registration_code}</div>
                              <div className="mt-0.5 text-[10px] font-sans font-semibold text-slate-400">
                                {new Date(r.created_at).toLocaleDateString(
                                  "en-IN",
                                  {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  }
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="font-extrabold text-[#14253D]">
                                {r.students?.student_name}
                              </div>
                              <div className="text-[11px] font-semibold text-slate-500">
                                Parent: {r.students?.parent_name} &bull;{" "}
                                {r.students?.parent_phone}
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="font-bold text-[#14253D]">
                                {r.board} &bull; {r.standard}
                              </div>
                              <div className="max-w-[190px] truncate text-[11px] text-slate-500">
                                {(r.selected_subjects || []).join(", ")}
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <span className="font-bold capitalize text-[#14253D]">
                                {r.learning_mode === "online"
                                  ? "Online"
                                  : "Offline Home"}
                              </span>
                              <div className="text-[11px] text-slate-500">
                                {r.learning_mode === "online"
                                  ? r.city
                                  : `${r.locality || "Shantipur"} (${
                                      r.pin_code || ""
                                    })`}
                              </div>
                            </td>
                            <td className="px-4 py-3.5 font-bold">
                              {r.final_amount_paise !== null ? (
                                <div>
                                  <span className="text-[#14253D]">
                                    {formatInrFromPaise(r.final_amount_paise)}
                                  </span>
                                  {r.coupon_code && (
                                    <span className="ml-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] text-emerald-700">
                                      {r.coupon_code}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-[11px] font-extrabold text-amber-700">
                                  To Be Discussed
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3.5">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold uppercase ${
                                  STATUS_BADGES[r.payment_status] ||
                                  "bg-slate-100 text-slate-700"
                                }`}
                              >
                                {r.payment_status}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openDetailsModal(r)}
                                  className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-[#14253D] hover:bg-slate-50"
                                >
                                  Manage
                                </button>
                                <a
                                  href={`/api/admin/registrations/${r.id}/download`}
                                  title="Download individual Excel"
                                  className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-[#1B5E3A]"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                </a>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* MFA Setup Panel */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                <h2 className="font-heading text-lg font-extrabold text-[#14253D]">
                  Two-Factor Authentication (MFA)
                </h2>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  Protect your Vigyan Tirtha admin account with a TOTP
                  authenticator app (Google Authenticator / Authy).
                </p>

                {hasMfa ? (
                  <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-extrabold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    TOTP MFA is active on your account.
                  </div>
                ) : mfaSetup ? (
                  <form
                    onSubmit={handleVerifyMfaEnrollment}
                    className="mt-4 space-y-3"
                  >
                    <div className="flex justify-center rounded-xl border border-slate-200 bg-white p-3">
                      <Image
                        src={mfaSetup.qrCode}
                        alt="Scan TOTP QR Code"
                        width={160}
                        height={160}
                        unoptimized
                        className="h-40 w-40"
                      />
                    </div>
                    <p className="break-all rounded-lg bg-slate-50 p-2 font-mono text-[11px] text-slate-600">
                      Secret: {mfaSetup.secret}
                    </p>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={mfaVerifyCode}
                      onChange={(e) => setMfaVerifyCode(e.target.value)}
                      placeholder="Enter 6-digit code"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-center font-mono text-sm font-bold"
                    />
                    <button
                      type="submit"
                      className="w-full cursor-pointer rounded-xl bg-[#1B5E3A] py-2 text-xs font-extrabold text-white"
                    >
                      Confirm &amp; Activate MFA
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={handleStartMfaEnrollment}
                    className="mt-4 cursor-pointer rounded-xl bg-[#1B5E3A] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#154A2D]"
                  >
                    Enable TOTP Authenticator
                  </button>
                )}
              </div>

              {/* Audit Log Feed */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-2">
                <h2 className="font-heading text-lg font-extrabold text-[#14253D]">
                  Recent Admin &amp; Security Audit Log
                </h2>
                <div className="mt-4 divide-y divide-slate-100 text-xs">
                  {auditLogs.length === 0 ? (
                    <p className="py-6 text-center text-slate-400">
                      No audit events recorded yet.
                    </p>
                  ) : (
                    auditLogs.map((log) => (
                      <div
                        key={log.id}
                        className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                      >
                        <div>
                          <span className="font-mono font-bold text-[#14253D]">
                            {log.action}
                          </span>
                          {log.target_id && (
                            <span className="ml-2 text-slate-500">
                              ({log.target_id})
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-400">
                          {log.ip_address || "internal"} &bull;{" "}
                          {new Date(log.created_at).toLocaleString("en-IN", {
                            timeZone: "Asia/Kolkata",
                          })}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Student Details & Fee Assignment Modal */}
      {selectedRecord && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14253D]/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#7298B5] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="font-mono text-xs font-bold text-[#7198B5]">
                  {selectedRecord.registration_code}
                </p>
                <h3 className="font-heading text-xl font-extrabold text-[#14253D]">
                  {selectedRecord.students?.student_name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="cursor-pointer rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#14253D]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl bg-[#FFF8F0] p-4 text-xs sm:grid-cols-2">
              <div>
                <span className="font-bold text-slate-500">Parent:</span>{" "}
                <span className="font-extrabold">
                  {selectedRecord.students?.parent_name}
                </span>
              </div>
              <div>
                <span className="font-bold text-slate-500">Student Phone:</span>{" "}
                <span className="font-extrabold">
                  {selectedRecord.students?.student_phone}
                </span>
              </div>
              <div>
                <span className="font-bold text-slate-500">Parent Phone:</span>{" "}
                <span className="font-extrabold">
                  {selectedRecord.students?.parent_phone}
                </span>
              </div>
              <div>
                <span className="font-bold text-slate-500">School:</span>{" "}
                <span className="font-extrabold">
                  {selectedRecord.students?.school_name}
                </span>
              </div>
              <div>
                <span className="font-bold text-slate-500">
                  Board &amp; Class:
                </span>{" "}
                <span className="font-extrabold">
                  {selectedRecord.board} &bull; {selectedRecord.standard}
                </span>
              </div>
              <div>
                <span className="font-bold text-slate-500">Subjects:</span>{" "}
                <span className="font-extrabold">
                  {selectedRecord.selected_subjects.join(", ")}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="font-bold text-slate-500">Location:</span>{" "}
                <span className="font-semibold">
                  {selectedRecord.learning_mode === "online"
                    ? `${selectedRecord.city}, ${selectedRecord.service_region}`
                    : `${selectedRecord.locality}, ${selectedRecord.address}, PIN ${selectedRecord.pin_code}`}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="font-bold text-slate-500">Schedule:</span>{" "}
                <span className="font-semibold">
                  {selectedRecord.preferred_timing} (
                  {selectedRecord.preferred_days.join(", ")})
                </span>
              </div>
              {selectedRecord.additional_message && (
                <div className="sm:col-span-2">
                  <span className="font-bold text-slate-500">Message:</span>{" "}
                  <span>{selectedRecord.additional_message}</span>
                </div>
              )}
            </div>

            {/* Signed Payment Link for Parent */}
            {selectedRecord.signedCheckoutUrl && (
              <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-[#7298B5]/35 bg-slate-50 px-3.5 py-2.5 text-xs">
                <span className="truncate font-mono text-slate-600">
                  {selectedRecord.signedCheckoutUrl}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(
                      selectedRecord.signedCheckoutUrl || ""
                    );
                    setToast("Signed checkout link copied for parent.");
                  }}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-[#7298B5] px-2.5 py-1 font-bold text-white"
                >
                  <Copy className="h-3 w-3" />
                  Copy Link
                </button>
              </div>
            )}

            {/* Google Form Sync Status */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
              <div>
                <span className="font-bold text-slate-500">
                  Google Form Sync:
                </span>{" "}
                <span className="font-extrabold uppercase text-[#14253D]">
                  {selectedRecord.google_form_sync_status || "pending"}
                </span>
                {selectedRecord.google_form_last_error && (
                  <p className="mt-0.5 text-[11px] text-rose-600">
                    {selectedRecord.google_form_last_error}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={async () => {
                  const res = await fetch("/api/admin/google-form/sync", {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      "x-csrf-token": getCookieValue("vt_admin_csrf"),
                    },
                    body: JSON.stringify({
                      registrationId: selectedRecord.id,
                      forceResync: true,
                    }),
                  });
                  const d = (await res.json()) as {
                    ok?: boolean;
                    skipped?: boolean;
                    error?: string;
                  };
                  if (!res.ok || !d.ok) {
                    setToast(d.error || "Google Form sync failed.");
                    return;
                  }
                  setToast(
                    d.skipped
                      ? "Set GOOGLE_FORM_WEBHOOK_URL & GOOGLE_FORM_WEBHOOK_SECRET first."
                      : "Student record synced to Google Form!"
                  );
                  await fetchData();
                }}
                className="cursor-pointer rounded-lg border border-[#6B9B72] bg-white px-2.5 py-1 font-bold text-[#1B5E3A] hover:bg-[#6B9B72]/10"
              >
                Sync to Google Form
              </button>
            </div>

            {/* Payment Transactions */}
            <div className="mt-4">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Payment Transactions
              </h4>
              {selectedRecord.payments.length === 0 ? (
                <p className="mt-1.5 text-xs text-slate-400">
                  No Razorpay orders created yet.
                </p>
              ) : (
                <div className="mt-2 space-y-1.5 text-xs">
                  {selectedRecord.payments.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between rounded-xl border border-slate-200 px-3 py-2"
                    >
                      <div>
                        <span className="font-mono font-bold">
                          {p.razorpay_order_id}
                        </span>
                        {p.razorpay_payment_id && (
                          <span className="ml-2 font-mono text-slate-500">
                            ({p.razorpay_payment_id})
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold">
                          {formatInrFromPaise(p.amount_paise)}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                            STATUS_BADGES[p.status] || ""
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Assign Offline Fee & Update Status Form */}
            <form onSubmit={handleSaveRecordUpdates} className="mt-5 space-y-4">
              {selectedRecord.learning_mode === "offline" &&
                selectedRecord.payment_status !== "paid" && (
                  <div>
                    <label
                      htmlFor="offlineFee"
                      className="mb-1 flex items-center gap-1 text-xs font-extrabold text-[#14253D]"
                    >
                      <IndianRupee className="h-3.5 w-3.5 text-[#6B9B72]" />
                      Assign Home Tuition Fee (INR)
                    </label>
                    <input
                      id="offlineFee"
                      type="number"
                      min="1"
                      step="1"
                      value={offlineFeeInput}
                      onChange={(e) => setOfflineFeeInput(e.target.value)}
                      placeholder="e.g. 1500"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-bold text-[#14253D]"
                    />
                    <p className="mt-1 text-[11px] text-slate-500">
                      Indicative ~₹1,500/month &bull; 3 classes/week &bull;
                      Shantipur only &bull; Negotiable. Saving a fee approves
                      Razorpay payment on the student&apos;s checkout link.
                    </p>
                  </div>
                )}

              <div>
                <label
                  htmlFor="regStatus"
                  className="mb-1 block text-xs font-extrabold text-[#14253D]"
                >
                  Admission Processing Status
                </label>
                <select
                  id="regStatus"
                  value={statusInput}
                  onChange={(e) => setStatusInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-bold text-[#14253D]"
                >
                  <option value="pending_payment">Pending Payment</option>
                  <option value="fee_discussion_pending">
                    Fee Discussion Pending
                  </option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedRecord(null)}
                  className="cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-xs font-extrabold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingRecord}
                  className="cursor-pointer rounded-xl bg-[#1B5E3A] px-5 py-2 text-xs font-extrabold text-white hover:bg-[#154A2D] disabled:opacity-60"
                >
                  {savingRecord ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
