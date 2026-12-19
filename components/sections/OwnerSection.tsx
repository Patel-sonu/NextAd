"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Briefcase,
  Camera,
  FolderGit2,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  Quote,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import SectionBackground from "@/components/ui/SectionBackground";
import SmartMediaImage from "@/components/ui/SmartMediaImage";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";
import { isDisplayableImage } from "@/data/cmsBlog";
import {
  defaultOwnerProfile,
  parseOwnerProfile,
  type OwnerProfileData,
} from "@/data/ownerProfile";
import { uploadImageToMedia } from "@/src/components/admin/imageUpload";

const EASE = [0.16, 1, 0.3, 1] as const;

export type OwnerPreviewField =
  | "eyebrow"
  | "headingPrefix"
  | "headingHighlight"
  | "name"
  | "role"
  | "company"
  | "location"
  | "experienceYears"
  | "quote"
  | "bio"
  | "highlightValue"
  | "highlightLabel"
  | "experienceRole"
  | "experiencePeriod"
  | "experienceOrg"
  | "experienceSummary"
  | "projectCategory"
  | "projectMetric"
  | "projectTitle"
  | "projectSummary";

function EditableText({
  as: Tag,
  value,
  placeholder,
  className,
  editable,
  onChange,
}: {
  as: "h2" | "h3" | "h4" | "p" | "span";
  value: string;
  placeholder?: string;
  className?: string;
  editable: boolean;
  onChange?: (next: string) => void;
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!editable || !el) return;
    if (document.activeElement !== el && el.textContent !== value) {
      el.textContent = value;
    }
  }, [editable, value]);

  if (!editable) {
    return <Tag className={className}>{value}</Tag>;
  }

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        ref.current = node;
      }}
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      className={className}
      onInput={(event) => onChange?.(event.currentTarget.textContent ?? "")}
    />
  );
}

export default function OwnerSection({
  theme = "navy",
  variant = "full",
  profile: passedProfile,
  onTextChange,
  onImageChange,
}: {
  theme?: "navy" | "light";
  variant?: "full" | "strip";
  profile?: OwnerProfileData;
  onTextChange?: (
    field: OwnerPreviewField,
    value: string,
    index?: number,
  ) => void;
  onImageChange?: (nextPhoto: string) => void;
}) {
  const reduceMotion = !!useReducedMotion();
  const isEditable = Boolean(onTextChange);
  const [activeTab, setActiveTab] = useState<"experience" | "projects">("experience");
  const [fetchedProfile, setFetchedProfile] = useState<OwnerProfileData>(
    passedProfile ?? defaultOwnerProfile,
  );
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const isLight = theme === "light";

  useEffect(() => {
    if (passedProfile) return;
    const controller = new AbortController();

    async function loadProfile() {
      try {
        const response = await fetch("/api/owner-profile", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data = (await response.json()) as Record<string, unknown>;
        setFetchedProfile(parseOwnerProfile(data));
      } catch {
        // Keep default static owner profile when CMS is unavailable.
      }
    }

    void loadProfile();
    return () => controller.abort();
  }, [passedProfile]);

  const founderProfile = passedProfile ?? fetchedProfile;

  if (variant === "strip") {
    return (
      <section
        id="founder"
        aria-labelledby="founder-heading"
        className={`relative isolate overflow-hidden border-t px-4 py-16 sm:px-8 sm:py-24 lg:px-10 ${
          isLight
            ? "border-[#071B3A]/10 bg-white text-[#071B3A]"
            : "border-white/10 bg-[#071B3A] text-white"
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F3292C]/50 to-transparent"
        />
        {!isLight && <SectionBackground variant="spotlight" vignette={false} />}

        <div className="relative z-10 mx-auto max-w-[1380px]">
          <motion.div
            initial={reduceMotion ? false : { y: 16 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.5, ease: EASE }}
            className={`flex flex-col items-start gap-6 rounded-3xl border p-5 backdrop-blur-sm sm:p-8 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:p-10 ${
              isLight
                ? "border-slate-200 bg-[#F2F4F7]"
                : "border-white/15 bg-[#0B2249]/85"
            }`}
          >
            <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
              <div className="relative aspect-[4/5] w-28 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[#071126] shadow-lg sm:w-36">
                {isDisplayableImage(founderProfile.photo) && (
                  <SmartMediaImage
                    src={founderProfile.photo}
                    alt={`${founderProfile.name} — ${founderProfile.role} at ${founderProfile.company}`}
                    fill
                    sizes="(max-width: 640px) 112px, 144px"
                    className="object-cover object-top"
                  />
                )}
              </div>

              <div className="max-w-2xl">
                <p
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold ${
                    isLight
                      ? "border-[#071B3A]/15 bg-white text-[#F3292C]"
                      : "border-white/15 bg-white/5 text-[#FF9B00]"
                  }`}
                >
                  {founderProfile.eyebrow}
                </p>

                <h2
                  id="founder-heading"
                  className={`mt-3 font-[family-name:var(--font-playfair)] text-2xl font-extrabold tracking-tight sm:text-3xl ${
                    isLight ? "text-[#071B3A]" : "text-white"
                  }`}
                >
                  {founderProfile.name}
                </h2>
                <p
                  className={`mt-1 text-sm font-medium ${
                    isLight ? "text-slate-600" : "text-white/70"
                  }`}
                >
                  {founderProfile.role} • {founderProfile.company}
                </p>

                <div className="mt-4 flex items-start gap-2.5">
                  <Quote
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#F3292C]"
                    aria-hidden="true"
                  />
                  <p
                    className={`text-sm italic leading-relaxed sm:text-base ${
                      isLight ? "text-slate-700" : "text-white/85"
                    }`}
                  >
                    &ldquo;{founderProfile.quote}&rdquo;
                  </p>
                </div>
              </div>
            </div>

            <Link
              href="/about-us"
              className="group inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#FF9B00]/40 bg-[#FF9B00]/15 px-5 py-3 text-sm font-semibold text-[#FF9B00] transition-colors hover:bg-[#FF9B00] hover:text-[#030814] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
            >
              <span>Meet the founder</span>
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </motion.div>
        </div>
      </section>
    );
  }

  async function handlePreviewPhotoPick(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !onImageChange) return;
    setUploadingPhoto(true);
    setPhotoError("");
    try {
      const nextUrl = await uploadImageToMedia(file, founderProfile.name, {
        normalizeSize: true,
        width: 900,
        height: 1200,
      });
      onImageChange(nextUrl);
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : "Could not upload portrait photo.",
      );
    } finally {
      setUploadingPhoto(false);
    }
  }

  return (
    <section
      id="founder"
      aria-labelledby="founder-heading"
      className={`${
        isEditable ? "na-admin-owner-live-preview " : ""
      }relative isolate overflow-hidden border-t px-4 py-16 sm:px-8 sm:py-28 lg:px-10 ${
        isLight
          ? "border-[#071B3A]/10 bg-white text-[#071B3A]"
          : "border-white/10 bg-[#071B3A] text-white"
      }`}
    >
      {/* Top gradient hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F3292C]/50 to-transparent"
      />

      {!isLight && !isEditable && (
        <SectionBackground variant="spotlight" vignette={false} />
      )}

      <div className="na-owner-container relative z-10 mx-auto max-w-[1380px]">
        {/* Section header */}
        <motion.div
          initial={reduceMotion || isEditable ? false : { y: 18 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.55, ease: EASE }}
          className="na-owner-header max-w-2xl"
        >
          <p
            className={`na-owner-eyebrow-pill inline-flex items-center gap-2.5 rounded-full border px-4 py-1.5 text-sm font-semibold backdrop-blur-sm ${
              isLight
                ? "border-[#071B3A]/15 bg-[#F2F4F7] text-[#F3292C]"
                : "border-white/10 bg-white/5 text-white/80"
            }`}
          >
            <span className="relative flex h-2 w-2">
              {!reduceMotion && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F3292C] opacity-75" />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#F3292C]" />
            </span>
            <EditableText
              as="span"
              value={founderProfile.eyebrow}
              placeholder="Meet the Founder"
              editable={isEditable}
              onChange={(val) => onTextChange?.("eyebrow", val)}
              className={isLight ? "text-[#071B3A]" : "text-[#FF9B00]"}
            />
          </p>

          <h2
            id="founder-heading"
            className={`mt-5 font-[family-name:var(--font-playfair)] text-[2rem] font-extrabold leading-[1.12] tracking-tight sm:text-5xl ${
              isLight ? "text-[#071B3A]" : "text-white"
            }`}
          >
            <EditableText
              as="span"
              value={founderProfile.headingPrefix}
              placeholder="Built on Strategy,"
              editable={isEditable}
              onChange={(val) => onTextChange?.("headingPrefix", val)}
            />{" "}
            <EditableText
              as="span"
              value={founderProfile.headingHighlight}
              placeholder="Driven by Accountability."
              editable={isEditable}
              onChange={(val) => onTextChange?.("headingHighlight", val)}
              className="na-owner-gradient-text bg-gradient-to-r from-[#F3292C] via-[#FF6036] to-[#FF9B00] bg-clip-text text-transparent"
            />
          </h2>
        </motion.div>

        {/* Main 2-column showcase: Large Portrait left + Details, Experience & Projects right */}
        <div className="na-owner-grid mt-12 grid items-start gap-12 lg:grid-cols-12 lg:gap-14 xl:gap-16">
          {/* Left: Big Portrait Photo + Quote */}
          <motion.div
            initial={reduceMotion || isEditable ? false : { y: 22 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6, ease: EASE }}
            className="na-owner-left lg:col-span-5"
          >
            <div className="na-owner-portrait-frame relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#FF9B00]/45 via-white/15 to-[#F3292C]/35 p-[1.5px] shadow-[0_32px_90px_-24px_rgba(243,41,44,0.35)]">
              <div className="na-owner-portrait-box relative aspect-[3/4] w-full overflow-hidden rounded-[22px] bg-[#071126]">
                {isDisplayableImage(founderProfile.photo) && (
                  <SmartMediaImage
                    src={founderProfile.photo}
                    alt={`${founderProfile.name} — ${founderProfile.role} at ${founderProfile.company}`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
                  />
                )}

                {/* Bottom readability gradient */}
                <div
                  aria-hidden="true"
                  className="na-owner-portrait-gradient pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#030814] via-[#030814]/70 to-transparent"
                />

                {/* Top floating badge */}
                <div className="na-owner-exp-badge absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#030814]/75 px-3.5 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-md">
                  <Award className="h-3.5 w-3.5 text-[#FF9B00]" aria-hidden="true" />
                  <span>
                    <EditableText
                      as="span"
                      value={founderProfile.experienceYears}
                      placeholder="6+ Years"
                      editable={isEditable}
                      onChange={(val) => onTextChange?.("experienceYears", val)}
                    />{" "}
                    Experience
                  </span>
                </div>

                {isEditable && onImageChange && (
                  <label className="na-owner-preview-photo-btn">
                    {uploadingPhoto ? (
                      <LoaderCircle size={15} className="na-admin-spinner" />
                    ) : (
                      <Camera size={15} aria-hidden="true" />
                    )}
                    <span>{uploadingPhoto ? "Uploading..." : "Change photo"}</span>
                    <input
                      type="file"
                      accept="image/*,.webp"
                      hidden
                      onChange={(e) => void handlePreviewPhotoPick(e)}
                    />
                  </label>
                )}

                {photoError && (
                  <p className="na-blog-preview-photo-error" role="alert">
                    {photoError}
                  </p>
                )}

                {/* Name & role overlay at bottom */}
                <div className="na-owner-portrait-overlay absolute inset-x-0 bottom-0 p-4 sm:p-7">
                  <p className="na-owner-location inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FF9B00]">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    <EditableText
                      as="span"
                      value={founderProfile.location}
                      placeholder="City, State"
                      editable={isEditable}
                      onChange={(val) => onTextChange?.("location", val)}
                    />
                  </p>
                  <EditableText
                    as="h3"
                    value={founderProfile.name}
                    placeholder="Founder Name"
                    editable={isEditable}
                    onChange={(val) => onTextChange?.("name", val)}
                    className="mt-1.5 font-[family-name:var(--font-playfair)] text-2xl font-bold text-white sm:text-3xl"
                  />
                  <p className="na-owner-role-line mt-0.5 text-sm font-medium text-white/75">
                    <EditableText
                      as="span"
                      value={founderProfile.role}
                      placeholder="Founder & Strategist"
                      editable={isEditable}
                      onChange={(val) => onTextChange?.("role", val)}
                    />{" "}
                    •{" "}
                    <EditableText
                      as="span"
                      value={founderProfile.company}
                      placeholder="NextAd Digital"
                      editable={isEditable}
                      onChange={(val) => onTextChange?.("company", val)}
                    />
                  </p>
                </div>
              </div>
            </div>

            {/* Editorial Quote */}
            <div
              className={`na-owner-quote-card mt-5 rounded-2xl border p-5 backdrop-blur-sm ${
                isLight
                  ? "border-slate-200 bg-[#F2F4F7]"
                  : "border-white/10 bg-[#0B2249]/80"
              }`}
            >
              <div className="na-owner-quote-row flex items-start gap-3.5">
                <Quote className="mt-0.5 h-5 w-5 shrink-0 text-[#F3292C]" aria-hidden="true" />
                <p
                  className={`text-sm italic leading-relaxed ${
                    isLight ? "text-slate-700" : "text-white/80"
                  }`}
                >
                  &ldquo;
                  <EditableText
                    as="span"
                    value={founderProfile.quote}
                    placeholder="Founder quote..."
                    editable={isEditable}
                    onChange={(val) => onTextChange?.("quote", val)}
                  />
                  &rdquo;
                </p>
              </div>
            </div>
            {/* Founder Direct Contact (shown only when configured in Admin -> Owner Profile) */}
            {(founderProfile.phone || founderProfile.whatsappNumber || founderProfile.email) && (
              <div className="mt-4 flex flex-wrap gap-2.5">
                {founderProfile.phone && (
                  <a
                    href={`tel:${founderProfile.phone.replace(/[^\d+]/g, "")}`}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                      isLight
                        ? "border-slate-200 bg-white text-[#071B3A] hover:border-[#F3292C]"
                        : "border-white/15 bg-[#0B2249]/85 text-white/90 hover:border-[#FF9B00]"
                    }`}
                  >
                    <Phone className="h-3.5 w-3.5 text-[#FF9B00]" aria-hidden="true" />
                    <span>{founderProfile.phone}</span>
                  </a>
                )}
                {founderProfile.whatsappNumber && (
                  <a
                    href={`https://wa.me/${founderProfile.whatsappNumber.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#25D366]/45 bg-[#25D366]/15 px-3.5 py-2 text-xs font-semibold text-[#25D366] transition-colors hover:bg-[#25D366] hover:text-white"
                  >
                    <WhatsAppIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                )}
                {founderProfile.email && (
                  <a
                    href={`mailto:${founderProfile.email}`}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors break-all ${
                      isLight
                        ? "border-slate-200 bg-white text-[#071B3A] hover:border-[#F3292C]"
                        : "border-white/15 bg-[#0B2249]/85 text-white/90 hover:border-[#FF9B00]"
                    }`}
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0 text-[#F3292C]" aria-hidden="true" />
                    <span>{founderProfile.email}</span>
                  </a>
                )}
              </div>
            )}
          </motion.div>

          {/* Right: Bio, Metrics, Experience & Projects */}
          <motion.div
            initial={reduceMotion || isEditable ? false : { y: 22 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6, delay: 0.06, ease: EASE }}
            className="na-owner-right lg:col-span-7"
          >
            {/* Bio */}
            <div
              className={`na-owner-bio-card rounded-2xl border p-4 sm:p-8 ${
                isLight
                  ? "border-slate-200 bg-[#F2F4F7]/80"
                  : "border-white/10 bg-[#0B2249]/85"
              }`}
            >
              <div
                className={`na-owner-bio-label flex items-center gap-2 text-xs font-semibold uppercase tracking-wider ${
                  isLight ? "text-[#F3292C]" : "text-[#FF9B00]"
                }`}
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Leadership &amp; Vision</span>
              </div>
              <EditableText
                as="p"
                value={founderProfile.bio}
                placeholder="Write founder bio..."
                editable={isEditable}
                onChange={(val) => onTextChange?.("bio", val)}
                className={`na-owner-bio-text mt-3 text-base leading-relaxed sm:text-lg ${
                  isLight ? "text-slate-700" : "text-white/85"
                }`}
              />

              {/* Key Highlights */}
              <div
                className={`na-owner-highlights mt-6 grid grid-cols-1 gap-2.5 border-t pt-6 sm:grid-cols-3 sm:gap-5 ${
                  isLight ? "border-slate-200" : "border-white/10"
                }`}
              >
                {founderProfile.highlights.map((item, idx) => (
                  <div
                    key={`hl-${idx}`}
                    className={`na-owner-highlight-box rounded-xl border px-3.5 py-3 sm:px-4 ${
                      isLight
                        ? "border-slate-200 bg-white shadow-sm"
                        : "border-white/10 bg-white/[0.04]"
                    }`}
                  >
                    <EditableText
                      as="p"
                      value={item.value}
                      placeholder="6+ Years"
                      editable={isEditable}
                      onChange={(val) => onTextChange?.("highlightValue", val, idx)}
                      className={`na-owner-highlight-val font-[family-name:var(--font-playfair)] text-lg font-extrabold sm:text-2xl ${
                        isLight ? "text-[#071B3A]" : "text-white"
                      }`}
                    />
                    <EditableText
                      as="p"
                      value={item.label}
                      placeholder="Label"
                      editable={isEditable}
                      onChange={(val) => onTextChange?.("highlightLabel", val, idx)}
                      className={`na-owner-highlight-lbl mt-0.5 text-[11px] font-medium uppercase tracking-wider sm:text-xs ${
                        isLight ? "text-slate-500" : "text-white/50"
                      }`}
                    />
                  </div>
                ))}
              </div>

              {/* Core Expertise Pills */}
              <div className="na-owner-skills mt-5 flex flex-wrap gap-2">
                {founderProfile.skills.map((skill) => (
                  <span
                    key={skill}
                    className={`na-owner-skill-pill rounded-full border px-3 py-1 text-xs font-medium ${
                      isLight
                        ? "border-slate-200 bg-white text-[#071B3A]"
                        : "border-white/12 bg-white/[0.05] text-white/85"
                    }`}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Interactive Switcher: Work Experience vs Key Projects */}
            <div className="na-owner-tabs-wrap mt-8">
              <div
                role="tablist"
                aria-label="Founder background"
                className={`na-owner-tablist flex w-full rounded-xl border p-1 sm:inline-flex sm:w-auto ${
                  isLight
                    ? "border-slate-200 bg-[#F2F4F7]"
                    : "border-white/10 bg-[#0B2249]"
                }`}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "experience"}
                  onClick={() => setActiveTab("experience")}
                  className={`na-owner-tab inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00] sm:flex-none sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm ${
                    activeTab === "experience"
                      ? "is-active bg-gradient-to-r from-[#F3292C] to-[#FF6036] text-white shadow-[0_0_20px_rgba(243,41,44,0.4)]"
                      : isLight
                        ? "text-slate-600 hover:text-[#071B3A]"
                        : "text-white/65 hover:text-white"
                  }`}
                >
                  <Briefcase className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
                  Work Experience
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "projects"}
                  onClick={() => setActiveTab("projects")}
                  className={`na-owner-tab inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00] sm:flex-none sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm ${
                    activeTab === "projects"
                      ? "is-active bg-gradient-to-r from-[#F3292C] to-[#FF6036] text-white shadow-[0_0_20px_rgba(243,41,44,0.4)]"
                      : isLight
                        ? "text-slate-600 hover:text-[#071B3A]"
                        : "text-white/65 hover:text-white"
                  }`}
                >
                  <FolderGit2 className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
                  Key Projects
                </button>
              </div>

              {activeTab === "experience" ? (
                <div role="tabpanel" className="na-owner-panel-list mt-5 space-y-4">
                  {founderProfile.experiences.map((exp, idx) => (
                    <motion.div
                      key={`exp-${idx}`}
                      initial={reduceMotion || isEditable ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: idx * 0.06, ease: EASE }}
                      className={`na-owner-item-card group relative rounded-2xl border p-5 transition-colors ${
                        isLight
                          ? "border-slate-200 bg-white shadow-sm hover:border-[#F3292C]/40"
                          : "border-white/10 bg-[#0B2249]/85 hover:border-[#FF9B00]/40"
                      }`}
                    >
                      <div className="na-owner-item-top flex flex-wrap items-center justify-between gap-2">
                        <EditableText
                          as="h4"
                          value={exp.role}
                          placeholder="Role"
                          editable={isEditable}
                          onChange={(val) => onTextChange?.("experienceRole", val, idx)}
                          className={`font-[family-name:var(--font-playfair)] text-lg font-bold ${
                            isLight ? "text-[#071B3A]" : "text-white"
                          }`}
                        />
                        <EditableText
                          as="span"
                          value={exp.period}
                          placeholder="2023 — Present"
                          editable={isEditable}
                          onChange={(val) => onTextChange?.("experiencePeriod", val, idx)}
                          className={`na-owner-period rounded-full border px-3 py-0.5 text-xs font-semibold ${
                            isLight
                              ? "border-[#F3292C]/25 bg-[#F3292C]/10 text-[#F3292C]"
                              : "border-[#FF9B00]/30 bg-[#FF9B00]/10 text-[#FF9B00]"
                          }`}
                        />
                      </div>
                      <EditableText
                        as="p"
                        value={exp.org}
                        placeholder="Organization"
                        editable={isEditable}
                        onChange={(val) => onTextChange?.("experienceOrg", val, idx)}
                        className={`na-owner-org mt-1 text-xs font-semibold uppercase tracking-wider ${
                          isLight ? "text-slate-500" : "text-white/50"
                        }`}
                      />
                      <EditableText
                        as="p"
                        value={exp.summary}
                        placeholder="Experience summary..."
                        editable={isEditable}
                        onChange={(val) => onTextChange?.("experienceSummary", val, idx)}
                        className={`na-owner-item-summary mt-2.5 text-sm leading-relaxed ${
                          isLight ? "text-slate-600" : "text-white/75"
                        }`}
                      />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div role="tabpanel" className="na-owner-panel-list mt-5 space-y-4">
                  {founderProfile.projects.map((project, idx) => (
                    <motion.div
                      key={`proj-${idx}`}
                      initial={reduceMotion || isEditable ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: idx * 0.06, ease: EASE }}
                      className={`na-owner-item-card group relative rounded-2xl border p-5 transition-colors ${
                        isLight
                          ? "border-slate-200 bg-white shadow-sm hover:border-[#F3292C]/40"
                          : "border-white/10 bg-[#0B2249]/85 hover:border-[#F3292C]/45"
                      }`}
                    >
                      <div className="na-owner-item-top flex flex-wrap items-center justify-between gap-2">
                        <EditableText
                          as="span"
                          value={project.category}
                          placeholder="Category"
                          editable={isEditable}
                          onChange={(val) => onTextChange?.("projectCategory", val, idx)}
                          className={`na-owner-org text-xs font-semibold uppercase tracking-wider ${
                            isLight ? "text-slate-500" : "text-white/50"
                          }`}
                        />
                        <span
                          className={`na-owner-period inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold ${
                            isLight
                              ? "border-[#F3292C]/25 bg-[#F3292C]/10 text-[#F3292C]"
                              : "border-[#FF9B00]/30 bg-[#FF9B00]/10 text-[#FF9B00]"
                          }`}
                        >
                          <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                          <EditableText
                            as="span"
                            value={project.metric}
                            placeholder="Metric"
                            editable={isEditable}
                            onChange={(val) => onTextChange?.("projectMetric", val, idx)}
                          />
                        </span>
                      </div>
                      <EditableText
                        as="h4"
                        value={project.title}
                        placeholder="Project title"
                        editable={isEditable}
                        onChange={(val) => onTextChange?.("projectTitle", val, idx)}
                        className={`mt-2 font-[family-name:var(--font-playfair)] text-lg font-bold ${
                          isLight ? "text-[#071B3A]" : "text-white"
                        }`}
                      />
                      <EditableText
                        as="p"
                        value={project.summary}
                        placeholder="Project summary..."
                        editable={isEditable}
                        onChange={(val) => onTextChange?.("projectSummary", val, idx)}
                        className={`na-owner-item-summary mt-2 text-sm leading-relaxed ${
                          isLight ? "text-slate-600" : "text-white/75"
                        }`}
                      />
                    </motion.div>
                  ))}
                </div>
              )}

              {!isEditable && (
                <div className="mt-7 flex flex-wrap items-center gap-5">
                  <Link
                    href={isLight ? "/contact-us" : "#contact"}
                    className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#F3292C] to-[#E01E21] px-6 py-3.5 text-sm font-bold text-white shadow-[0_0_28px_rgba(243,41,44,0.45)] transition-all duration-300 hover:shadow-[0_0_44px_rgba(243,41,44,0.75)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
                  >
                    Work Directly With Our Team
                    <ArrowRight
                      size={16}
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </Link>
                  <Link
                    href="/portfolio"
                    className={`inline-flex items-center gap-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF9B00] ${
                      isLight
                        ? "text-[#071B3A] hover:text-[#F3292C]"
                        : "text-[#FF9B00] hover:text-white"
                    }`}
                  >
                    Explore Portfolio Work
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
