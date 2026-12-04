"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Home,
  Languages,
  Laptop,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  School,
  ShieldCheck,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import {
  BOARDS,
  CLASS5_SUBJECT,
  GENDERS,
  getAllowedStandards,
  getAvailableSubjects,
  OFFLINE_CLASSES_PER_WEEK,
  OFFLINE_INDICATIVE_FEE_DISPLAY,
  OFFLINE_SERVICE_REGION,
  ONLINE_CLASSES_PER_WEEK,
  ONLINE_SERVICE_REGION,
  ONLINE_VALIDITY,
  PREFERRED_DAYS_OPTIONS,
  PREFERRED_TIMINGS,
  type Board,
  type Gender,
  type LearningMode,
  type Standard,
} from "@/lib/curriculum";
import {
  DAYS_BN,
  formatBilingual,
  GENDER_BN,
  STANDARD_BN,
  SUBJECT_BN,
  TIMING_BN,
  type FormLanguage,
} from "@/lib/i18n-form";

interface FormState {
  studentName: string;
  dateOfBirth: string;
  gender: Gender | "";
  studentPhone: string;
  parentName: string;
  parentPhone: string;
  email: string;
  schoolName: string;
  board: Board;
  standard: Standard;
  selectedSubjects: string[];
  learningMode: LearningMode;
  city: string;
  locality: string;
  address: string;
  pinCode: string;
  preferredTiming: string;
  preferredDays: string[];
  previousPerformance: string;
  additionalMessage: string;
  parentConsent: boolean;
  termsAccepted: boolean;
}

const INITIAL_FORM_STATE: FormState = {
  studentName: "",
  dateOfBirth: "",
  gender: "",
  studentPhone: "",
  parentName: "",
  parentPhone: "",
  email: "",
  schoolName: "",
  board: "CBSE",
  standard: "Class 6",
  selectedSubjects: ["Science", "Mathematics"],
  learningMode: "online",
  city: "",
  locality: "",
  address: "",
  pinCode: "",
  preferredTiming: PREFERRED_TIMINGS[3],
  preferredDays: ["Mon - Wed - Fri"],
  previousPerformance: "",
  additionalMessage: "",
  parentConsent: false,
  termsAccepted: false,
};

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

function DualText({
  lang,
  en,
  bn,
  inline = false,
}: {
  lang: FormLanguage;
  en: string;
  bn: string;
  inline?: boolean;
}) {
  if (lang === "en") return <>{en}</>;
  if (lang === "bn") return <span className="font-bengali">{bn}</span>;
  if (inline) {
    return (
      <>
        {en}{" "}
        <span className="font-bengali font-semibold text-[#14253D]/75">
          ({bn})
        </span>
      </>
    );
  }
  return (
    <span className="flex flex-col leading-snug">
      <span>{en}</span>
      <span className="font-bengali text-xs font-semibold text-[#14253D]/75">
        {bn}
      </span>
    </span>
  );
}

function FieldRow({
  icon,
  iconBg,
  labelEn,
  labelBn,
  lang,
  required,
  htmlFor,
  error,
  hintEn,
  hintBn,
  children,
}: {
  icon: React.ReactNode;
  iconBg: string;
  labelEn: string;
  labelBn: string;
  lang: FormLanguage;
  required?: boolean;
  htmlFor?: string;
  error?: string;
  hintEn?: string;
  hintBn?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 sm:gap-4">
      <div
        aria-hidden="true"
        className={`mt-7 hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:flex ${iconBg}`}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <label
          htmlFor={htmlFor}
          className="mb-1.5 flex items-start gap-2 text-sm font-bold text-[#14253D]"
        >
          <span
            aria-hidden="true"
            className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg sm:hidden ${iconBg}`}
          >
            {icon}
          </span>
          <span>
            {lang !== "bn" && <span>{labelEn}</span>}
            {lang === "both" && (
              <span className="font-bengali ml-1.5 text-xs font-semibold text-[#5A83A6]">
                / {labelBn}
              </span>
            )}
            {lang === "bn" && <span className="font-bengali">{labelBn}</span>}
            {required && <span className="ml-0.5 text-[#D64545]">*</span>}
          </span>
        </label>
        {children}
        {(hintEn || hintBn) && !error && (
          <p className="mt-1 text-xs font-medium text-[#14253D]/65">
            {lang === "en" && hintEn}
            {lang === "bn" && (
              <span className="font-bengali">{hintBn || hintEn}</span>
            )}
            {lang === "both" && (
              <>
                {hintEn}
                {hintBn && (
                  <span className="font-bengali ml-1 text-[#14253D]/60">
                    ({hintBn})
                  </span>
                )}
              </>
            )}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-1 text-xs font-bold text-[#C93B3B]">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

const inputClassName =
  "w-full rounded-xl border border-[#7298B5]/55 bg-[#FFFDF9] px-3.5 py-2.5 text-sm font-medium text-[#14253D] placeholder:text-[#14253D]/40 shadow-[inset_0_1px_2px_rgba(20,37,61,0.04)] transition focus:border-[#7298B5] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#7298B5]/25";

export function RegistrationForm({
  turnstileSiteKey,
}: {
  turnstileSiteKey?: string;
}) {
  const router = useRouter();
  const [lang, setLang] = useState<FormLanguage>("both");
  const [form, setForm] = useState<FormState>(INITIAL_FORM_STATE);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string>("");
  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const turnstileWidgetId = useRef<string | undefined>(undefined);

  const allowedStandards = useMemo(
    () => getAllowedStandards(form.board),
    [form.board]
  );

  const availableSubjects = useMemo(
    () => getAvailableSubjects(form.board, form.standard),
    [form.board, form.standard]
  );

  useEffect(() => {
    if (
      turnstileSiteKey &&
      turnstileRef.current &&
      window.turnstile &&
      !turnstileWidgetId.current
    ) {
      turnstileWidgetId.current = window.turnstile.render(
        turnstileRef.current,
        {
          sitekey: turnstileSiteKey,
          callback: (token: string) => setTurnstileToken(token),
          "expired-callback": () => setTurnstileToken(""),
        }
      );
    }
  }, [turnstileSiteKey]);

  function handleBoardChange(nextBoard: Board) {
    const nextAllowed = getAllowedStandards(nextBoard);
    const nextStandard = nextAllowed.includes(form.standard)
      ? form.standard
      : nextAllowed[0];
    const nextAvailable = getAvailableSubjects(nextBoard, nextStandard);
    const nextSubjects =
      nextStandard === "Class 5"
        ? [CLASS5_SUBJECT]
        : form.selectedSubjects.filter((s) => nextAvailable.includes(s));

    setForm((prev) => ({
      ...prev,
      board: nextBoard,
      standard: nextStandard,
      selectedSubjects:
        nextSubjects.length > 0 ? nextSubjects : [nextAvailable[0]],
    }));
  }

  function handleStandardChange(nextStandard: Standard) {
    const nextAvailable = getAvailableSubjects(form.board, nextStandard);
    const nextSubjects =
      nextStandard === "Class 5"
        ? [CLASS5_SUBJECT]
        : form.selectedSubjects.filter((s) => nextAvailable.includes(s));

    setForm((prev) => ({
      ...prev,
      standard: nextStandard,
      selectedSubjects:
        nextSubjects.length > 0 ? nextSubjects : [nextAvailable[0]],
    }));
  }

  function toggleSubject(subject: string) {
    if (form.standard === "Class 5") return;
    setForm((prev) => {
      const exists = prev.selectedSubjects.includes(subject);
      const next = exists
        ? prev.selectedSubjects.filter((s) => s !== subject)
        : [...prev.selectedSubjects, subject];
      return { ...prev, selectedSubjects: next };
    });
  }

  function togglePreferredDay(dayOption: string) {
    setForm((prev) => {
      const exists = prev.preferredDays.includes(dayOption);
      const next = exists
        ? prev.preferredDays.filter((d) => d !== dayOption)
        : [...prev.preferredDays, dayOption];
      return { ...prev, preferredDays: next };
    });
  }

  function handleReset() {
    setForm(INITIAL_FORM_STATE);
    setFieldErrors({});
    setGlobalError(null);
    if (window.turnstile && turnstileWidgetId.current) {
      window.turnstile.reset(turnstileWidgetId.current);
      setTurnstileToken("");
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setGlobalError(null);
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          turnstileToken: turnstileToken || undefined,
        }),
      });

      const rawText = await res.text();
      let data: {
        ok?: boolean;
        error?: string;
        fieldErrors?: Record<string, string[]>;
        checkoutUrl?: string;
      } = {};

      try {
        data = JSON.parse(rawText);
      } catch {
        setGlobalError(
          `Server returned an unexpected response (HTTP ${res.status}). Please verify Supabase database setup and environment variables.`
        );
        setIsSubmitting(false);
        return;
      }

      if (!res.ok || !data.ok || !data.checkoutUrl) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setGlobalError(
          data.error || "Please review the highlighted fields and try again."
        );
        setIsSubmitting(false);
        return;
      }

      router.push(data.checkoutUrl);
    } catch {
      setGlobalError(
        "Network error while submitting registration. Please check your connection and try again."
      );
      setIsSubmitting(false);
    }
  }

  const getErr = (field: string) => fieldErrors[field]?.[0];

  return (
    <>
      {turnstileSiteKey && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onLoad={() => {
            if (
              turnstileRef.current &&
              window.turnstile &&
              !turnstileWidgetId.current
            ) {
              turnstileWidgetId.current = window.turnstile.render(
                turnstileRef.current,
                {
                  sitekey: turnstileSiteKey,
                  callback: (token: string) => setTurnstileToken(token),
                  "expired-callback": () => setTurnstileToken(""),
                }
              );
            }
          }}
        />
      )}

      <div className="relative z-10 mx-auto max-w-3xl rounded-[28px] border-2 border-[#7298B5] bg-[#FFFCF8]/95 p-5 shadow-[0_14px_40px_rgba(20,37,61,0.08)] sm:p-8 md:p-10">
        {/* Language Toggle Bar for Parents */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#7298B5]/35 bg-[#FFF8F0] px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#14253D]">
            <Languages className="h-4 w-4 text-[#7298B5]" />
            <span>
              Language / <span className="font-bengali">ভাষা নির্বাচন করুন</span>:
            </span>
          </div>
          <div
            role="group"
            aria-label="Form Language"
            className="flex items-center gap-1.5"
          >
            {(
              [
                { id: "both", label: "English + বাংলা" },
                { id: "en", label: "English" },
                { id: "bn", label: "বাংলা" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLang(opt.id)}
                className={`cursor-pointer rounded-xl px-3 py-1 text-xs font-extrabold transition ${
                  lang === opt.id
                    ? "bg-[#6B9B72] text-white shadow-2xs"
                    : "border border-[#7298B5]/35 bg-white text-[#14253D]/80 hover:border-[#7298B5]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-8">
          {globalError && (
            <div
              role="alert"
              className="rounded-2xl border border-[#E35D5B]/50 bg-[#FDF0F0] px-4 py-3 text-sm font-bold text-[#9F2B2B]"
            >
              {globalError}
            </div>
          )}

          {/* Section 1: Student Information */}
          <section className="space-y-5">
            <div className="flex items-center gap-2 border-b border-[#7298B5]/25 pb-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#7298B5]/15 text-[#14253D]">
                <User className="h-4 w-4 text-[#7298B5]" />
              </span>
              <h3 className="font-heading text-xl font-bold text-[#14253D]">
                <DualText
                  lang={lang}
                  en="1. Student Information"
                  bn="১. শিক্ষার্থীর তথ্য"
                  inline
                />
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <FieldRow
                  icon={<User className="h-4 w-4 text-[#5A83A6]" />}
                  iconBg="bg-[#E5EFF7]"
                  labelEn="Student Full Name"
                  labelBn="শিক্ষার্থীর পুরো নাম"
                  lang={lang}
                  required
                  htmlFor="studentName"
                  error={getErr("studentName")}
                >
                  <input
                    id="studentName"
                    name="studentName"
                    type="text"
                    required
                    value={form.studentName}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, studentName: e.target.value }))
                    }
                    placeholder={
                      lang === "bn"
                        ? "শিক্ষার্থীর পুরো নাম লিখুন"
                        : "Enter student's full name / শিক্ষার্থীর পুরো নাম"
                    }
                    className={inputClassName}
                  />
                </FieldRow>
              </div>

              <FieldRow
                icon={<Calendar className="h-4 w-4 text-[#D97777]" />}
                iconBg="bg-[#FCE8E6]"
                labelEn="Student Date of Birth"
                labelBn="জন্মতারিখ"
                lang={lang}
                htmlFor="dateOfBirth"
                hintEn="Optional"
                hintBn="ঐচ্ছিক"
                error={getErr("dateOfBirth")}
              >
                <input
                  id="dateOfBirth"
                  name="dateOfBirth"
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, dateOfBirth: e.target.value }))
                  }
                  className={inputClassName}
                />
              </FieldRow>

              <FieldRow
                icon={<Users className="h-4 w-4 text-[#D99B30]" />}
                iconBg="bg-[#FDF3DC]"
                labelEn="Student Gender"
                labelBn="শিক্ষার্থীর লিঙ্গ"
                lang={lang}
                required
                error={getErr("gender")}
              >
                <div className="flex flex-wrap gap-2 pt-1">
                  {GENDERS.map((g) => {
                    const selected = form.gender === g;
                    return (
                      <label
                        key={g}
                        className={`flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-bold transition ${
                          selected
                            ? "border-[#6B9B72] bg-[#6B9B72]/12 text-[#14253D]"
                            : "border-[#7298B5]/40 bg-[#FFFDF9] text-[#14253D]/80 hover:border-[#7298B5]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="gender"
                          value={g}
                          checked={selected}
                          onChange={() =>
                            setForm((p) => ({ ...p, gender: g }))
                          }
                          className="h-3.5 w-3.5 accent-[#6B9B72]"
                        />
                        <span>
                          {formatBilingual(lang, g, GENDER_BN[g] || g)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </FieldRow>

              <FieldRow
                icon={<Phone className="h-4 w-4 text-[#528C5C]" />}
                iconBg="bg-[#E6F2E8]"
                labelEn="Student Mobile Number"
                labelBn="শিক্ষার্থীর মোবাইল নম্বর"
                lang={lang}
                required
                htmlFor="studentPhone"
                hintEn="10-digit Indian mobile number"
                hintBn="১০ সংখ্যার ভারতীয় মোবাইল নম্বর"
                error={getErr("studentPhone")}
              >
                <input
                  id="studentPhone"
                  name="studentPhone"
                  type="tel"
                  inputMode="numeric"
                  required
                  value={form.studentPhone}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, studentPhone: e.target.value }))
                  }
                  placeholder="e.g. 9876543210"
                  className={inputClassName}
                />
              </FieldRow>

              <FieldRow
                icon={<User className="h-4 w-4 text-[#7298B5]" />}
                iconBg="bg-[#E8F1F8]"
                labelEn="Parent / Guardian Name"
                labelBn="অভিভাবকের নাম"
                lang={lang}
                required
                htmlFor="parentName"
                error={getErr("parentName")}
              >
                <input
                  id="parentName"
                  name="parentName"
                  type="text"
                  required
                  value={form.parentName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, parentName: e.target.value }))
                  }
                  placeholder={
                    lang === "bn"
                      ? "পিতা / মাতা বা অভিভাবকের নাম লিখুন"
                      : "Enter parent / guardian name"
                  }
                  className={inputClassName}
                />
              </FieldRow>

              <FieldRow
                icon={<Phone className="h-4 w-4 text-[#528C5C]" />}
                iconBg="bg-[#E6F2E8]"
                labelEn="Parent / Guardian Mobile Number"
                labelBn="অভিভাবকের মোবাইল নম্বর"
                lang={lang}
                required
                htmlFor="parentPhone"
                hintEn="10-digit Indian mobile number"
                hintBn="১০ সংখ্যার ভারতীয় মোবাইল নম্বর"
                error={getErr("parentPhone")}
              >
                <input
                  id="parentPhone"
                  name="parentPhone"
                  type="tel"
                  inputMode="numeric"
                  required
                  value={form.parentPhone}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, parentPhone: e.target.value }))
                  }
                  placeholder="e.g. 9876543210"
                  className={inputClassName}
                />
              </FieldRow>

              <FieldRow
                icon={<Mail className="h-4 w-4 text-[#D97A73]" />}
                iconBg="bg-[#FCE9E7]"
                labelEn="Email Address"
                labelBn="ইমেল ঠিকানা"
                lang={lang}
                htmlFor="email"
                hintEn="Optional (for payment receipts)"
                hintBn="ঐচ্ছিক — পেমেন্ট রসিদের জন্য"
                error={getErr("email")}
              >
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, email: e.target.value }))
                  }
                  placeholder="student@example.com"
                  className={inputClassName}
                />
              </FieldRow>

              <div className="md:col-span-2">
                <FieldRow
                  icon={<School className="h-4 w-4 text-[#5A83A6]" />}
                  iconBg="bg-[#E5EFF7]"
                  labelEn="School Name"
                  labelBn="বিদ্যালয়ের নাম"
                  lang={lang}
                  required
                  htmlFor="schoolName"
                  error={getErr("schoolName")}
                >
                  <input
                    id="schoolName"
                    name="schoolName"
                    type="text"
                    required
                    value={form.schoolName}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, schoolName: e.target.value }))
                    }
                    placeholder={
                      lang === "bn"
                        ? "বর্তমান বিদ্যালয়ের নাম লিখুন"
                        : "Enter current school name / বর্তমান বিদ্যালয়ের নাম"
                    }
                    className={inputClassName}
                  />
                </FieldRow>
              </div>
            </div>
          </section>

          {/* Section 2: Course Selection */}
          <section className="space-y-5">
            <div className="flex items-center gap-2 border-b border-[#7298B5]/25 pb-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#F3CB68]/25 text-[#14253D]">
                <GraduationCap className="h-4 w-4 text-[#B6891B]" />
              </span>
              <h3 className="font-heading text-xl font-bold text-[#14253D]">
                <DualText
                  lang={lang}
                  en="2. Course Selection"
                  bn="২. কোর্স নির্বাচন"
                  inline
                />
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <FieldRow
                icon={<GraduationCap className="h-4 w-4 text-[#5A83A6]" />}
                iconBg="bg-[#E5EFF7]"
                labelEn="Education Board"
                labelBn="শিক্ষা বোর্ড"
                lang={lang}
                required
                htmlFor="board"
                error={getErr("board")}
              >
                <select
                  id="board"
                  name="board"
                  value={form.board}
                  onChange={(e) => handleBoardChange(e.target.value as Board)}
                  className={inputClassName}
                >
                  {BOARDS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </FieldRow>

              <FieldRow
                icon={<BookOpen className="h-4 w-4 text-[#528C5C]" />}
                iconBg="bg-[#E6F2E8]"
                labelEn="Current Standard / Class"
                labelBn="বর্তমান শ্রেণি"
                lang={lang}
                required
                htmlFor="standard"
                hintEn={
                  form.board === "CBSE"
                    ? "CBSE available for Class 5 to Class 10"
                    : "ICSE available for Class 5 to Class 9"
                }
                hintBn={
                  form.board === "CBSE"
                    ? "সিবিএসই (CBSE)-র জন্য পঞ্চম থেকে দশম শ্রেণি উপলব্ধ"
                    : "আইসিএসই (ICSE)-র জন্য পঞ্চম থেকে নবম শ্রেণি উপলব্ধ"
                }
                error={getErr("standard")}
              >
                <select
                  id="standard"
                  name="standard"
                  value={form.standard}
                  onChange={(e) =>
                    handleStandardChange(e.target.value as Standard)
                  }
                  className={inputClassName}
                >
                  {allowedStandards.map((std) => (
                    <option key={std} value={std}>
                      {formatBilingual(lang, std, STANDARD_BN[std] || std)}
                    </option>
                  ))}
                </select>
              </FieldRow>

              <div className="md:col-span-2">
                <FieldRow
                  icon={<Sparkles className="h-4 w-4 text-[#C28D1C]" />}
                  iconBg="bg-[#FDF3DC]"
                  labelEn={`Subjects (${form.board} - ${form.standard})`}
                  labelBn={`বিষয়সমূহ (${form.board} - ${
                    STANDARD_BN[form.standard] || form.standard
                  })`}
                  lang={lang}
                  required
                  error={getErr("selectedSubjects")}
                >
                  {form.standard === "Class 5" ? (
                    <div className="flex items-center gap-2.5 rounded-xl border border-[#6B9B72]/55 bg-[#6B9B72]/10 px-4 py-3 text-sm font-bold text-[#14253D]">
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#6B9B72]" />
                      <span>
                        {formatBilingual(
                          lang,
                          CLASS5_SUBJECT,
                          SUBJECT_BN[CLASS5_SUBJECT]
                        )}
                      </span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {availableSubjects.map((subject) => {
                        const checked =
                          form.selectedSubjects.includes(subject);
                        return (
                          <label
                            key={subject}
                            className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-bold transition ${
                              checked
                                ? "border-[#6B9B72] bg-[#6B9B72]/12 text-[#14253D] shadow-xs"
                                : "border-[#7298B5]/45 bg-[#FFFDF9] text-[#14253D]/80 hover:border-[#7298B5]"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleSubject(subject)}
                              className="h-4 w-4 accent-[#6B9B72]"
                            />
                            <span>
                              {formatBilingual(
                                lang,
                                subject,
                                SUBJECT_BN[subject] || subject
                              )}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </FieldRow>
              </div>
            </div>
          </section>

          {/* Section 3: Learning Mode */}
          <section className="space-y-5">
            <div className="flex items-center gap-2 border-b border-[#7298B5]/25 pb-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#6B9B72]/20 text-[#14253D]">
                <Laptop className="h-4 w-4 text-[#6B9B72]" />
              </span>
              <h3 className="font-heading text-xl font-bold text-[#14253D]">
                <DualText
                  lang={lang}
                  en="3. Learning Mode"
                  bn="৩. শিক্ষণের মাধ্যম"
                  inline
                />
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({ ...p, learningMode: "online" }))
                }
                className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition ${
                  form.learningMode === "online"
                    ? "border-[#6B9B72] bg-[#6B9B72]/10 shadow-sm"
                    : "border-[#7298B5]/40 bg-[#FFFDF9] hover:border-[#7298B5]"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-heading text-base font-extrabold text-[#14253D]">
                    <Laptop className="h-5 w-5 text-[#6B9B72]" />
                    {lang === "bn" ? "অনলাইন ক্লাস" : "ONLINE CLASSES"}
                  </span>
                  <span className="rounded-full bg-[#6B9B72] px-2.5 py-0.5 text-xs font-extrabold text-white">
                    {lang === "bn" ? "₹৪৯৯ / শিক্ষাবর্ষ" : "₹499 / Session"}
                  </span>
                </div>
                {lang !== "bn" && (
                  <>
                    <p className="mt-1.5 text-xs font-semibold text-[#14253D]/75">
                      Service Area: {ONLINE_SERVICE_REGION} &bull;{" "}
                      {ONLINE_CLASSES_PER_WEEK}
                    </p>
                    <p className="mt-1 text-xs text-[#14253D]/65">
                      One-time payment for {ONLINE_VALIDITY.toLowerCase()}.
                    </p>
                  </>
                )}
                {lang !== "en" && (
                  <p className="font-bengali mt-1 text-xs font-semibold text-[#3B6B42]">
                    অনলাইন ক্লাস • নদিয়া জেলা, পশ্চিমবঙ্গ • সপ্তাহে ৫ দিন •
                    এককালীন ₹৪৯৯ (সম্পূর্ণ শিক্ষাবর্ষ)
                  </p>
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({ ...p, learningMode: "offline" }))
                }
                className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition ${
                  form.learningMode === "offline"
                    ? "border-[#6B9B72] bg-[#6B9B72]/10 shadow-sm"
                    : "border-[#7298B5]/40 bg-[#FFFDF9] hover:border-[#7298B5]"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-heading text-base font-extrabold text-[#14253D]">
                    <Home className="h-5 w-5 text-[#7298B5]" />
                    {lang === "bn"
                      ? "অফলাইন হোম টিউশন"
                      : "OFFLINE HOME TUITION"}
                  </span>
                  <span className="rounded-full bg-[#F3CB68]/45 px-2.5 py-0.5 text-[11px] font-extrabold text-[#14253D]">
                    {lang === "bn" ? "~₹১,৫০০/মাস" : "~₹1,500/mo (Negotiable)"}
                  </span>
                </div>
                {lang !== "bn" && (
                  <>
                    <p className="mt-1.5 text-xs font-semibold text-[#14253D]/75">
                      {OFFLINE_SERVICE_REGION} only &bull;{" "}
                      {OFFLINE_CLASSES_PER_WEEK}
                    </p>
                    <p className="mt-1 text-xs text-[#14253D]/65">
                      {OFFLINE_INDICATIVE_FEE_DISPLAY}. Payment enabled only
                      after administrator approval.
                    </p>
                  </>
                )}
                {lang !== "en" && (
                  <p className="font-bengali mt-1 text-xs font-semibold text-[#5A83A6]">
                    শুধুমাত্র শান্তিপুর, পশ্চিমবঙ্গ • সপ্তাহে ৩ দিন • আনুমানিক
                    ₹১,৫০০/মাস (আলোচনা সাপেক্ষ)
                  </p>
                )}
              </button>
            </div>

            {form.learningMode === "online" ? (
              <div className="rounded-2xl border border-[#7298B5]/35 bg-[#FFF8F0]/75 p-4">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#5A83A6]">
                  {lang === "bn"
                    ? "অনলাইন ক্লাস • নদিয়া জেলা, পশ্চিমবঙ্গ • ফি: ₹৪৯৯"
                    : `Online Classes • ${ONLINE_SERVICE_REGION} • Fee: ₹499`}
                </p>
                <FieldRow
                  icon={<MapPin className="h-4 w-4 text-[#528C5C]" />}
                  iconBg="bg-[#E6F2E8]"
                  labelEn="City / Town (Nadia District)"
                  labelBn="শহর / অঞ্চল (নদিয়া জেলা)"
                  lang={lang}
                  required
                  htmlFor="city"
                  error={getErr("city")}
                >
                  <input
                    id="city"
                    name="city"
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, city: e.target.value }))
                    }
                    placeholder={
                      lang === "bn"
                        ? "যেমন: শান্তিপুর, রানাঘাট, কৃষ্ণনগর, কল্যাণী"
                        : "e.g. Shantipur, Ranaghat, Krishnanagar, Kalyani"
                    }
                    className={inputClassName}
                  />
                </FieldRow>
              </div>
            ) : (
              <div className="space-y-4 rounded-2xl border border-[#7298B5]/40 bg-[#FFF8F0]/80 p-4">
                <div className="rounded-xl border border-[#F3CB68] bg-[#FDF6DE] px-3.5 py-2.5 text-xs font-bold text-[#14253D]">
                  {lang !== "bn" && (
                    <p>
                      Home tuition is strictly available within Shantipur, West
                      Bengal only (PIN 741404). Requests outside Shantipur
                      cannot be accepted.
                    </p>
                  )}
                  {lang !== "en" && (
                    <p className="font-bengali mt-1 font-semibold text-[#14253D]/85">
                      হোম টিউশন শুধুমাত্র শান্তিপুর, পশ্চিমবঙ্গের মধ্যেই উপলব্ধ
                      (পিন ৭৪১৪০৪)। শান্তিপুরের বাইরের আবেদন গ্রহণ করা হবে না।
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FieldRow
                    icon={<MapPin className="h-4 w-4 text-[#D97777]" />}
                    iconBg="bg-[#FCE8E6]"
                    labelEn="Locality in Shantipur"
                    labelBn="শান্তিপুরের পাড়া / এলাকা"
                    lang={lang}
                    required
                    htmlFor="locality"
                    error={getErr("locality")}
                  >
                    <input
                      id="locality"
                      name="locality"
                      type="text"
                      required
                      value={form.locality}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, locality: e.target.value }))
                      }
                      placeholder={
                        lang === "bn"
                          ? "যেমন: বাবলা, বাগআঁচড়া"
                          : "e.g. Babla, Baganchra"
                      }
                      className={inputClassName}
                    />
                  </FieldRow>

                  <FieldRow
                    icon={<MapPin className="h-4 w-4 text-[#5A83A6]" />}
                    iconBg="bg-[#E5EFF7]"
                    labelEn="PIN Code (Shantipur)"
                    labelBn="পিন কোড (শান্তিপুর)"
                    lang={lang}
                    required
                    htmlFor="pinCode"
                    hintEn="Shantipur PIN: 741404"
                    hintBn="শান্তিপুরের পিন: ৭৪১৪০৪"
                    error={getErr("pinCode")}
                  >
                    <input
                      id="pinCode"
                      name="pinCode"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={form.pinCode}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, pinCode: e.target.value }))
                      }
                      placeholder="741404"
                      className={inputClassName}
                    />
                  </FieldRow>
                </div>

                <FieldRow
                  icon={<Home className="h-4 w-4 text-[#528C5C]" />}
                  iconBg="bg-[#E6F2E8]"
                  labelEn="Full Home Address (Shantipur)"
                  labelBn="বাড়ির সম্পূর্ণ ঠিকানা (শান্তিপুর)"
                  lang={lang}
                  required
                  htmlFor="address"
                  error={getErr("address")}
                >
                  <textarea
                    id="address"
                    name="address"
                    rows={2}
                    required
                    value={form.address}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, address: e.target.value }))
                    }
                    placeholder={
                      lang === "bn"
                        ? "বাড়ি নং / রাস্তা / ল্যান্ডমার্ক, শান্তিপুর, নদিয়া"
                        : "House / Street / Landmark, Shantipur, Nadia, West Bengal"
                    }
                    className={inputClassName}
                  />
                </FieldRow>
              </div>
            )}
          </section>

          {/* Section 4: Additional Fields & Consent */}
          <section className="space-y-5">
            <div className="flex items-center gap-2 border-b border-[#7298B5]/25 pb-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#F4B4A6]/30 text-[#14253D]">
                <Clock className="h-4 w-4 text-[#C26554]" />
              </span>
              <h3 className="font-heading text-xl font-bold text-[#14253D]">
                <DualText
                  lang={lang}
                  en="4. Schedule & Consent"
                  bn="৪. সময়সূচি ও সম্মতি"
                  inline
                />
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <FieldRow
                icon={<Clock className="h-4 w-4 text-[#5A83A6]" />}
                iconBg="bg-[#E5EFF7]"
                labelEn="Preferred Class Timing"
                labelBn="পছন্দের ক্লাসের সময়"
                lang={lang}
                required
                htmlFor="preferredTiming"
                error={getErr("preferredTiming")}
              >
                <select
                  id="preferredTiming"
                  name="preferredTiming"
                  value={form.preferredTiming}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      preferredTiming: e.target.value,
                    }))
                  }
                  className={inputClassName}
                >
                  {PREFERRED_TIMINGS.map((slot) => (
                    <option key={slot} value={slot}>
                      {formatBilingual(lang, slot, TIMING_BN[slot] || slot)}
                    </option>
                  ))}
                </select>
              </FieldRow>

              <FieldRow
                icon={<GraduationCap className="h-4 w-4 text-[#C28D1C]" />}
                iconBg="bg-[#FDF3DC]"
                labelEn="Previous Academic Performance"
                labelBn="পূর্ববর্তী পরীক্ষার ফলাফল"
                lang={lang}
                htmlFor="previousPerformance"
                hintEn="Optional (e.g. 88% in Class 7 Annual)"
                hintBn="ঐচ্ছিক — যেমন: ৮৮%"
                error={getErr("previousPerformance")}
              >
                <input
                  id="previousPerformance"
                  name="previousPerformance"
                  type="text"
                  value={form.previousPerformance}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      previousPerformance: e.target.value,
                    }))
                  }
                  placeholder={
                    lang === "bn"
                      ? "শেষ পরীক্ষার নম্বর বা শতাংশ"
                      : "Marks / Grade in last exam"
                  }
                  className={inputClassName}
                />
              </FieldRow>

              <div className="md:col-span-2">
                <FieldRow
                  icon={<Calendar className="h-4 w-4 text-[#528C5C]" />}
                  iconBg="bg-[#E6F2E8]"
                  labelEn="Preferred Days"
                  labelBn="পছন্দের দিনসমূহ"
                  lang={lang}
                  required
                  error={getErr("preferredDays")}
                >
                  <div className="flex flex-wrap gap-2">
                    {PREFERRED_DAYS_OPTIONS.map((dayOpt) => {
                      const active = form.preferredDays.includes(dayOpt);
                      return (
                        <button
                          key={dayOpt}
                          type="button"
                          onClick={() => togglePreferredDay(dayOpt)}
                          className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                            active
                              ? "border-[#6B9B72] bg-[#6B9B72] text-white"
                              : "border-[#7298B5]/45 bg-[#FFFDF9] text-[#14253D]/80 hover:border-[#7298B5]"
                          }`}
                        >
                          {formatBilingual(
                            lang,
                            dayOpt,
                            DAYS_BN[dayOpt] || dayOpt
                          )}
                        </button>
                      );
                    })}
                  </div>
                </FieldRow>
              </div>

              <div className="md:col-span-2">
                <FieldRow
                  icon={<MessageSquare className="h-4 w-4 text-[#7298B5]" />}
                  iconBg="bg-[#E8F1F8]"
                  labelEn="Additional Requirements / Message"
                  labelBn="অতিরিক্ত বক্তব্য বা জিজ্ঞাসা"
                  lang={lang}
                  htmlFor="additionalMessage"
                  hintEn="Optional"
                  hintBn="ঐচ্ছিক"
                  error={getErr("additionalMessage")}
                >
                  <textarea
                    id="additionalMessage"
                    name="additionalMessage"
                    rows={2}
                    value={form.additionalMessage}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        additionalMessage: e.target.value,
                      }))
                    }
                    placeholder={
                      lang === "bn"
                        ? "কোনো নির্দিষ্ট অধ্যায়, দুর্বল বিষয় বা জিজ্ঞাসা থাকলে লিখুন..."
                        : "Any specific focus areas, weak chapters, or questions for Bipra Das Sir..."
                    }
                    className={inputClassName}
                  />
                </FieldRow>
              </div>
            </div>

            <div className="rounded-2xl border border-[#7298B5]/35 bg-[#EEF5FA]/70 px-4 py-3 text-xs font-semibold text-[#14253D]/85">
              <ShieldCheck className="mr-1.5 inline h-4 w-4 text-[#6B9B72]" />
              {lang !== "bn" && (
                <span>
                  Your registration details will be used only for admission,
                  communication and academic purposes.
                </span>
              )}
              {lang !== "en" && (
                <p className="font-bengali mt-1 text-[#14253D]/80">
                  আপনার প্রদত্ত তথ্য শুধুমাত্র ভর্তি, যোগাযোগ এবং শিক্ষামূলক
                  প্রয়োজনেই ব্যবহৃত হবে।
                </p>
              )}
            </div>

            <div className="space-y-3 pt-1">
              <label className="flex cursor-pointer items-start gap-2.5 text-sm font-semibold text-[#14253D]">
                <input
                  type="checkbox"
                  checked={form.parentConsent}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, parentConsent: e.target.checked }))
                  }
                  className="mt-1 h-4 w-4 accent-[#6B9B72]"
                />
                <span>
                  {lang !== "bn" && (
                    <span>
                      I confirm that I am the parent / legal guardian (or have
                      parental consent) to submit this student admission
                      registration.
                    </span>
                  )}
                  {lang !== "en" && (
                    <span className="font-bengali block text-xs font-semibold text-[#14253D]/75">
                      আমি নিশ্চিত করছি যে আমি শিক্ষার্থীর অভিভাবক (অথবা
                      অভিভাবকের সম্মতি নিয়ে) এই ভর্তির আবেদনটি জমা দিচ্ছি।
                    </span>
                  )}
                  <span className="ml-0.5 text-[#D64545]">*</span>
                </span>
              </label>
              {getErr("parentConsent") && (
                <p role="alert" className="text-xs font-bold text-[#C93B3B]">
                  {getErr("parentConsent")}
                </p>
              )}

              <label className="flex cursor-pointer items-start gap-2.5 text-sm font-semibold text-[#14253D]">
                <input
                  type="checkbox"
                  checked={form.termsAccepted}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, termsAccepted: e.target.checked }))
                  }
                  className="mt-1 h-4 w-4 accent-[#6B9B72]"
                />
                <span>
                  {lang !== "bn" && (
                    <span>
                      I accept the{" "}
                      <Link
                        href="/terms"
                        target="_blank"
                        className="text-[#528C5C] underline underline-offset-2 hover:text-[#14253D]"
                      >
                        Terms of Admission
                      </Link>{" "}
                      and{" "}
                      <Link
                        href="/privacy"
                        target="_blank"
                        className="text-[#528C5C] underline underline-offset-2 hover:text-[#14253D]"
                      >
                        Privacy Policy
                      </Link>
                      .
                    </span>
                  )}
                  {lang !== "en" && (
                    <span className="font-bengali block text-xs font-semibold text-[#14253D]/75">
                      আমি ভর্তির শর্তাবলি (Terms) এবং গোপনীয়তা নীতি (Privacy
                      Policy) মেনে নিচ্ছি।
                    </span>
                  )}
                  <span className="ml-0.5 text-[#D64545]">*</span>
                </span>
              </label>
              {getErr("termsAccepted") && (
                <p role="alert" className="text-xs font-bold text-[#C93B3B]">
                  {getErr("termsAccepted")}
                </p>
              )}
            </div>

            {turnstileSiteKey && (
              <div className="flex justify-center pt-1">
                <div ref={turnstileRef} />
              </div>
            )}
          </section>

          {/* Action Buttons matching reference form */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <div className="relative flex items-center gap-3">
              {/* Left yellow burst accents */}
              <svg
                aria-hidden="true"
                className="hidden h-7 w-5 text-[#F3CB68] sm:block"
                viewBox="0 0 20 28"
                fill="none"
              >
                <path
                  d="M16 6L6 3M15 14L3 14M16 22L6 25"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>

              <button
                type="submit"
                disabled={isSubmitting}
                className="cursor-pointer rounded-xl border-b-4 border-[#4B7B52] bg-[#6B9B72] px-7 py-3 font-heading text-base font-extrabold text-white shadow-md transition hover:bg-[#5E8D65] active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting
                  ? lang === "bn"
                    ? "জমা হচ্ছে..."
                    : "Submitting..."
                  : lang === "bn"
                  ? "নিবন্ধন করুন ও এগিয়ে যান"
                  : lang === "en"
                  ? "Register & Proceed"
                  : "Register & Proceed / নিবন্ধন করুন"}
              </button>

              <button
                type="button"
                onClick={handleReset}
                disabled={isSubmitting}
                className="cursor-pointer rounded-xl border-b-4 border-[#B93E3C] bg-[#E35D5B] px-6 py-3 font-heading text-base font-extrabold text-white shadow-md transition hover:bg-[#D14D4B] active:translate-y-0.5 disabled:opacity-60"
              >
                {lang === "bn"
                  ? "রিসেট"
                  : lang === "en"
                  ? "Reset"
                  : "Reset / রিসেট"}
              </button>

              {/* Right yellow burst accents */}
              <svg
                aria-hidden="true"
                className="hidden h-7 w-5 text-[#F3CB68] sm:block"
                viewBox="0 0 20 28"
                fill="none"
              >
                <path
                  d="M4 6L14 3M5 14L17 14M4 22L14 25"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
