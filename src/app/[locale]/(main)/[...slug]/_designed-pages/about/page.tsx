import { getTranslations } from "next-intl/server";
import { MetricCounter } from "@/components/shared/metric-counter";
import { getApiV10ContactInfo } from "@/api/endpoints/contact-info";
import type { ContactInfo } from "@/api/models/contactInfo";
import { getApiV10Leader } from "@/api/endpoints/leader";
import type { Leader } from "@/api/models/leader";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { ArrowRight, BrainCircuit, BriefcaseBusiness, Building2, CalendarDays, Clock, Cloud, Database, ExternalLink, FileText, Globe, Handshake, Headset, Layers, Mail, MapPin, Phone, Send, Target, UserRound, UsersRound, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/shared/reveal";
import { fetchPublicJobs } from "@/utils/public-jobs";
import { resolveCmsFileUrl } from "@/utils/file";
import { CtaCinematic } from "@/components/shared/cta/cta-cinematic";
import ClientsWall from "../partners-clients/_components/clients-wall";
import { PageHero, Section, SectionHead, displayHeading, label, shell } from "../_components/page-sections";

const TECHS = [
  { key: "ai", icon: BrainCircuit },
  { key: "cloud", icon: Cloud },
  { key: "bigdata", icon: Database },
] as const;

const CORE_VALUES = ["value1", "value2", "value3", "value4"] as const;

const STATS = ["stat1", "stat2", "stat3"] as const;

const LEADER_HIGHLIGHTS = [
  { key: "highlight1", icon: Target },
  { key: "highlight2", icon: Layers },
  { key: "highlight3", icon: UsersRound },
] as const;

const LEADER_STATS = [
  { key: "stat1", icon: CalendarDays },
  { key: "stat2", icon: Layers },
  { key: "stat3", icon: Handshake },
  { key: "stat4", icon: UsersRound },
] as const;

const CAREER_HISTORY = [
  { period: "2006 – 2010", items: ["history1"] },
  { period: "2011 – 2016", items: ["history2", "history3", "history4"] },
  { period: "16/10/2023 – Now", items: ["history5", "history6"] },
] as const;

const leaderCard = "rounded-[22px] border border-[#F9B217]/10 bg-white/85 p-6 shadow-[0_24px_50px_-28px_rgba(176,118,0,0.3)] backdrop-blur sm:p-8";

function LeaderCardHead({ icon: Icon, title }: { icon: LucideIcon; title: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F9B217]/[0.07] text-[#E29800]">
        <Icon aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={1.75} />
      </span>
      <div>
        <h3 className="font-barlow text-[22px] font-bold leading-tight text-[#1B1F2E] sm:text-[24px]">{title}</h3>
        <span aria-hidden="true" className="mt-1.5 block h-[3px] w-8 rounded-full bg-[#F9B217]" />
      </div>
    </div>
  );
}

async function fetchContactInfos(): Promise<ContactInfo[]> {
  try {
    const res = await getApiV10ContactInfo({
      page: 1,
      pageSize: 50,
      sortField: "display_order",
      sortOrder: "asc",
      filters: "is_active==true",
    });
    const data = res?.responseData as { rows?: ContactInfo[] } | undefined;
    return Array.isArray(data?.rows) ? data.rows : [];
  } catch {
    return [];
  }
}

async function fetchLeaders(): Promise<Leader[]> {
  try {
    const res = await getApiV10Leader({
      page: 1,
      pageSize: 50,
      sortField: "display_order",
      sortOrder: "asc",
      filters: "is_active==true",
    });
    const data = res?.responseData as { rows?: Leader[] } | undefined;
    return Array.isArray(data?.rows) ? data.rows : [];
  } catch {
    return [];
  }
}

const getInitials = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "?";

const stripHtml = (html: string): string =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

const CONTACT_ICONS: Record<string, LucideIcon> = {
  website: Globe,
  email: Mail,
  phone: Phone,
  hotline: Headset,
  address: MapPin,
  branch: Building2,
  tax_code: FileText,
  working_hours: Clock,
};

export default async function AboutPage() {
  const t = await getTranslations("pages.about");
  const [jobsResponse, contactInfos, leaders] = await Promise.all([fetchPublicJobs(), fetchContactInfos(), fetchLeaders()]);
  const jobs = jobsResponse.jobs.slice(0, 3);

  return (
    <>
      <PageHero
        eyebrow={t("hero.eyebrow")}
        title={<>{t("hero.heading1")}<br /><span className="text-primary-light">{t("hero.heading2")}</span></>}
        summary={t("hero.summary")}
      />

      {/* Stat strip - company facts at a glance */}
      <div className="border-b border-border bg-white">
        <div className="container grid grid-cols-1 divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {STATS.map((key) => (
            <div key={key} className="flex items-baseline justify-center gap-3 py-6 sm:flex-col sm:items-center sm:gap-1 sm:py-7">
              <MetricCounter
                value={Number(t("hero." + key + "Value").replace(/[^\d]/g, ""))}
                suffix={t("hero." + key + "Value").replace(/[\d\s]/g, "")}
                duration={2.4}
                className={cn(displayHeading, "text-[26px] font-normal text-primary sm:text-[30px]")}
              />
              <span className={cn(label, "text-muted-foreground")}>{t("hero." + key + "Label")}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 01 - Giới thiệu MeU Solutions */}
      <Section variant="light" labelledBy="about-intro-title">
        <SectionHead eyebrow={t("intro.eyebrow")} title={t("intro.heading")} />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-14">
          <div className="grid content-start gap-6">
            <p className="max-w-[680px] text-[16px] leading-[1.8] text-muted-foreground">{t("intro.body1")}</p>
            <p className="max-w-[680px] text-[16px] leading-[1.8] text-muted-foreground">{t("intro.body2")}</p>
          </div>
          <div className="relative mx-auto min-h-[360px] w-full max-w-[520px] sm:min-h-[430px] lg:min-h-[480px]">
            <div className="absolute bottom-0 right-0 top-5 w-[72%] overflow-hidden rounded-[28px] border border-white bg-slate-100 shadow-[0_24px_60px_rgba(15,23,42,0.16)]">
              <Image
                src="/images/solutions/digital-transformation.jpg"
                alt={t("intro.heading")}
                fill
                sizes="(min-width: 1024px) 32vw, 70vw"
                className="object-cover transition duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-primary/10" />
            </div>
            <div className="absolute bottom-7 left-0 z-10 h-[42%] w-[57%] overflow-hidden rounded-[22px] border-[5px] border-white bg-slate-200 shadow-[0_18px_45px_rgba(15,23,42,0.2)] sm:bottom-9">
              <Image
                src="/images/solutions/custom-software.jpg"
                alt={t("intro.heading")}
                fill
                sizes="(min-width: 1024px) 24vw, 55vw"
                className="object-cover transition duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-slate-900/15 mix-blend-multiply" />
            </div>
            <div aria-hidden="true" className="absolute right-[4%] top-[13%] h-24 w-24 rounded-full bg-primary/10 blur-2xl" />
          </div>
        </div>
        <div className="mt-8 grid gap-5 rounded-2xl border border-border bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-8 lg:mt-10 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,1.35fr)] lg:items-center lg:gap-8">
          <p className={cn(label, "text-primary")}>{t("intro.techLabel")}</p>
          <ul className="grid gap-3 sm:grid-cols-3">
            {TECHS.map(({ key, icon: Icon }) => (
              <li key={key} className="group flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3.5 transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-[0_12px_28px_rgba(15,23,42,0.1)]">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <span className="text-[14px] font-medium text-foreground">{t("intro." + key)}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* 02 - Tầm nhìn / Sứ mệnh / Giá trị cốt lõi */}
      <Section variant="light" labelledBy="about-vision-title">
        <SectionHead eyebrow={t("vision.eyebrow")} title={t("vision.heading")} />
        <div className="grid gap-6 lg:grid-cols-2">
          <article className="group relative overflow-hidden rounded-2xl border border-border bg-surface-dark p-8 text-white transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_18px_40px_rgba(15,23,42,0.18)] sm:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_75%_at_100%_0%,rgba(49,92,255,0.28),transparent_68%)]"
            />
            <div className="relative flex flex-col gap-10">
              <div className="max-w-[88%] self-start">
                <p className={cn(label, "inline-flex items-center gap-2 text-primary-light")}>
                  <span aria-hidden="true" className="h-px w-6 bg-primary-light/70" />
                  {t("vision.visionLabel")}
                </p>
                <p className={cn(displayHeading, "mt-4 text-[24px] leading-[1.25] sm:text-[28px]")}>{t("vision.visionBody")}</p>
              </div>
              <div className="max-w-[88%] self-end text-right">
                <p className={cn(label, "inline-flex items-center gap-2 text-white/55")}>
                  {t("vision.missionLabel")}
                  <span aria-hidden="true" className="h-px w-6 bg-white/35" />
                </p>
                <p className={cn(displayHeading, "mt-4 text-[24px] leading-[1.25] sm:text-[28px]")}>{t("vision.missionBody")}</p>
              </div>
            </div>
          </article>
          <div className="group rounded-2xl border border-border bg-white p-8 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_18px_40px_rgba(15,23,42,0.1)] sm:p-10">
            <p className={cn(label, "text-muted-foreground")}>{t("vision.valuesLabel")}</p>
            <ul className="mt-7 grid gap-0 divide-y divide-border">
              {CORE_VALUES.map((key, i) => (
                <li key={key} className="group/item -mx-3 flex items-baseline gap-5 rounded-lg px-3 py-5 transition-colors duration-300 hover:bg-primary/[0.04] first:pt-0 last:pb-0">
                  <span className={cn(label, "shrink-0 text-primary transition-transform duration-300 group-hover/item:translate-x-1")}>{`0${i + 1}`}</span>
                  <span className="text-[17px] font-medium leading-[1.4] text-foreground">{t("vision." + key)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* 03 - Thông tin liên hệ */}
      <Section variant="light" labelledBy="about-contact-title">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-14">
          <div>
            <div className="flex items-center gap-4">
              <p className={cn(label, "text-primary")}>{t("contact.eyebrow")}</p>
              <span aria-hidden="true" className="h-[2px] w-14 rounded-full bg-gradient-to-r from-primary to-primary/0" />
            </div>
            <h2 id="about-contact-title" className="mt-5 text-balance font-barlow text-[32px] font-bold leading-[1.1] tracking-[-0.02em] text-foreground sm:text-[40px] lg:text-[46px]">
              {t("contact.headingLead")}<br /><span className="text-primary">{t("contact.headingAccent")}</span>
            </h2>
            <p className="mt-5 max-w-[440px] text-[15px] leading-[1.75] text-muted-foreground">{t("contact.description")}</p>
            <Link
              href="/contact?type=consultation"
              className="group mt-8 inline-flex items-center gap-3 rounded-full border border-primary/40 bg-primary/[0.06] px-6 py-3.5 text-[14px] font-semibold text-primary transition hover:border-primary hover:bg-primary hover:text-white"
            >
              <Send aria-hidden="true" className="h-4 w-4" />
              {t("contact.ctaButton")}
              <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2">
            {contactInfos.filter((info) => info.value).map((info, index, list) => {
              const value = info.value!;
              const baseKey = info.key.replace(/_\d+$/, "");
              const Icon = CONTACT_ICONS[info.key] ?? CONTACT_ICONS[baseKey] ?? Globe;
              const title = t.has("contact.labels." + info.key) ? t("contact.labels." + info.key) : info.key.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
              const external = baseKey === "address" || info.key === "website";
              const href = info.key === "email" ? `mailto:${value}`
                : ["phone", "hotline"].includes(baseKey) ? `tel:${value.replace(/[^+\d]/g, "")}`
                  : baseKey === "address" ? `https://maps.google.com/?q=${encodeURIComponent(value)}`
                    : info.key === "website" ? value
                      : undefined;
              const body = (
                <>
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/[0.06] text-primary">
                    <Icon aria-hidden="true" className="h-[20px] w-[20px]" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-semibold leading-tight text-foreground">{title}</p>
                    <p className="mt-1.5 break-words text-[13.5px] leading-[1.55] text-muted-foreground">{value}</p>
                  </div>
                  {info.key === "website" ? <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground transition group-hover:text-primary" /> : null}
                </>
              );
              const cardClass = "group flex h-full items-center gap-4 rounded-2xl border border-primary/10 bg-white/75 p-5 backdrop-blur transition hover:border-primary/35 hover:bg-white";
              return (
                <li key={info.id} className={cn(list.length % 2 === 1 && index === list.length - 1 && "sm:col-span-2")}>
                  {href ? (
                    <a href={href} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined} className={cardClass}>{body}</a>
                  ) : (
                    <div className={cardClass}>{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </Section>

      {/* 04 - Đối tác và khách hàng */}
      <Section variant="light" labelledBy="about-partners-title">
        <SectionHead eyebrow={t("partners.eyebrow")} title={t("partners.heading")} />
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-12">
          <p className="text-[15px] leading-[1.8] text-muted-foreground">{t("partners.body1")}</p>
          <p className="text-[15px] leading-[1.8] text-muted-foreground">{t("partners.body2")}</p>
        </div>
        <ClientsWall />
        <blockquote className="mt-14 border-l-2 border-primary pl-6 text-[18px] font-medium leading-[1.5] text-foreground sm:text-[20px]">
          {t("partners.closing")}
        </blockquote>
      </Section>

      {/* 05 - Tuyển dụng */}
      <Section variant="light" labelledBy="about-careers-title">
        <div className="relative overflow-hidden rounded-2xl border border-primary/10 bg-[#f4f7ff] p-8 text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-12 lg:p-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_80%_at_100%_100%,rgba(49,92,255,0.12),transparent_70%)]"
          />
          <div className="relative grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-16">
            <div>
              <p className={cn(label, "text-primary")}>{t("join.eyebrow")}</p>
              <h2 id="about-careers-title" className={cn(displayHeading, "mt-5 max-w-[560px] text-[26px] leading-[1.15] text-foreground sm:text-[34px]")}>{t("join.heading")}</h2>
              <p className="mt-6 max-w-[560px] text-[15px] leading-[1.75] text-muted-foreground">{t("join.body")}</p>
              <Link
                href="/about/careers"
                className={cn(label, "group mt-8 inline-flex items-center gap-3 rounded-full border border-primary/30 px-7 py-3.5 text-primary transition hover:border-primary hover:bg-primary/5")}
              >
                {t("join.ctaButton")}
                <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            {jobs.length > 0 ? (
              <div className="flex flex-col justify-center gap-3">
                <p className={cn(label, "text-muted-foreground")}>{t("join.openRolesLabel")}</p>
                {jobs.map((job) => (
                  <Link
                    key={job.id}
                    href={`/${job.slug}?type=jobs`}
                    className="group grid gap-1 rounded-xl border border-primary/10 bg-white/80 px-5 py-4 transition hover:border-primary/30 hover:bg-white"
                  >
                    <span className="text-[15px] font-medium text-foreground transition group-hover:text-primary">{job.title}</span>
                    {job.location ? <span className="text-[13px] text-muted-foreground">{job.location}</span> : null}
                  </Link>
                ))}
              </div>
            ) : (
              <figure className="flex flex-col justify-center gap-5 rounded-2xl border border-primary/10 bg-white/80 p-8">
                <blockquote className="text-[18px] font-medium leading-[1.5] text-foreground sm:text-[20px]">{t("join.quote")}</blockquote>
              </figure>
            )}
          </div>
        </div>
      </Section>

      {/* 06 - Đội ngũ lãnh đạo */}
      <section aria-labelledby="about-leadership-title" className="relative isolate scroll-mt-20 overflow-hidden py-16 text-foreground sm:py-24 lg:py-[112px]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_55%_45%_at_85%_8%,rgba(249,178,23,0.08),transparent_70%),radial-gradient(ellipse_45%_40%_at_0%_100%,rgba(249,178,23,0.10),transparent_70%)]" />
        <svg aria-hidden="true" viewBox="0 0 600 240" preserveAspectRatio="none" className="pointer-events-none absolute bottom-0 left-0 -z-10 h-[180px] w-[55%] text-[#F9B217] sm:h-[240px]">
          <path d="M0 120 C 140 60, 260 200, 420 170 S 560 210, 600 240 L0 240 Z" fill="currentColor" opacity="0.06" />
          <path d="M0 170 C 160 120, 300 230, 600 240 L0 240 Z" fill="currentColor" opacity="0.08" />
        </svg>
        <Reveal className={shell}>
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10">
            <div>
              <div className="flex items-center gap-4">
                <p className={cn(label, "text-[#A86F00]")}>{t("leadership.eyebrow")}</p>
                <span aria-hidden="true" className="h-px w-10 bg-[#F9B217]/50" />
              </div>
              <h2 id="about-leadership-title" className="mt-5 max-w-[560px] text-balance font-barlow text-[32px] font-bold leading-[1.08] tracking-[-0.02em] text-[#1B1F2E] sm:text-[44px] lg:text-[52px]">
                {t("leadership.headingLead")} <span className="text-[#F9B217]">{t("leadership.headingAccent")}</span>
              </h2>
              <p className="mt-5 max-w-[520px] text-[15px] leading-[1.75] text-muted-foreground sm:text-[16px]">{t("leadership.intro")}</p>
              <span aria-hidden="true" className="mt-7 block h-[3px] w-14 rounded-full bg-gradient-to-r from-[#F9B217] to-[#FFD166]" />
            </div>

            <div className="relative mx-auto h-[340px] w-full max-w-[480px] sm:h-[400px]">
              <div aria-hidden="true" className="absolute right-0 top-0 h-[80%] w-[68%] rotate-[10deg] rounded-[46%_54%_42%_58%/52%_44%_56%_48%] bg-gradient-to-br from-[#FFC93C] via-[#F9B217] to-[#E29800] shadow-[0_30px_60px_-20px_rgba(176,118,0,0.45)]" />
              <div aria-hidden="true" className="absolute right-[18%] top-[6%] h-[70%] w-[50%] rounded-full bg-white/10 blur-2xl" />
              <div className="absolute right-[18%] top-[13%] aspect-square w-[58%] overflow-hidden rounded-full border-[6px] border-white bg-white shadow-[0_24px_50px_-18px_rgba(15,23,42,0.35)]">
                <Image src="/images/ceo/tran-thanh-tuyen.png" alt={t("leadership.ceoName")} fill sizes="(min-width: 1024px) 300px, 60vw" className="object-cover" />
              </div>
              <div className="absolute bottom-2 left-0 z-10 rounded-2xl border border-[#F9B217]/15 bg-white/90 px-6 py-4 shadow-[0_18px_40px_-16px_rgba(176,118,0,0.35)] backdrop-blur-md sm:bottom-6">
                <span aria-hidden="true" className="absolute inset-y-4 left-0 w-[3px] rounded-full bg-[#F9B217]" />
                <h3 className="font-barlow text-[20px] font-bold leading-tight text-[#1B1F2E] sm:text-[22px]">{t("leadership.ceoName")}</h3>
                <p className={cn(label, "mt-1.5 text-[#A86F00]")}>{t("leadership.ceoRole")}</p>
              </div>
            </div>
          </div>

          <div className="mt-12 grid gap-6 lg:mt-16 lg:grid-cols-2">
            <article className={leaderCard}>
              <LeaderCardHead icon={UserRound} title={t("leadership.bioLabel")} />
              <div className="mt-6 grid gap-4">
                <p className="text-[14px] leading-[1.75] text-foreground/80">{t("leadership.bio1")}</p>
                <p className="text-[14px] leading-[1.75] text-foreground/80">{t("leadership.bio2")}</p>
              </div>
              <ul className="mt-7 grid gap-3 sm:grid-cols-3">
                {LEADER_HIGHLIGHTS.map(({ key, icon: Icon }) => (
                  <li key={key} className="flex items-center gap-3 rounded-xl bg-[#F9B217]/[0.05] px-3.5 py-3">
                    <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-[#E29800]" />
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold leading-tight text-[#1B1F2E]">{t("leadership." + key + "Title")}</p>
                      <p className="mt-0.5 text-[12px] leading-tight text-muted-foreground">{t("leadership." + key + "Desc")}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </article>

            <article className={leaderCard}>
              <LeaderCardHead icon={BriefcaseBusiness} title={t("leadership.historyLabel")} />
              <ol className="mt-6 grid">
                {CAREER_HISTORY.map((entry) => (
                  <li key={entry.period} className="relative flex gap-4 pb-7 last:pb-0 before:absolute before:bottom-0 before:left-[6px] before:top-4 before:w-px before:bg-[#F9B217]/20 last:before:hidden">
                    <span aria-hidden="true" className="relative z-10 mt-[5px] h-[13px] w-[13px] shrink-0 rounded-full bg-[#F9B217] ring-4 ring-[#F9B217]/10" />
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold leading-[1.5] text-[#D99400]">{entry.period}</p>
                      <ul className="mt-1.5 grid gap-1.5 text-[14px] leading-[1.6] text-foreground/85">
                        {entry.items.map((item) => (
                          <li key={item} className="flex gap-2.5">
                            <span aria-hidden="true" className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[#F9B217]/60" />
                            {t("leadership." + item)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ))}
              </ol>
            </article>
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-y-8 rounded-[22px] border border-[#F9B217]/10 bg-white/85 px-4 py-8 shadow-[0_24px_50px_-28px_rgba(176,118,0,0.3)] backdrop-blur sm:px-8 lg:grid-cols-4 lg:divide-x lg:divide-[#F9B217]/10">
            {LEADER_STATS.map(({ key, icon: Icon }) => {
              const value = t("leadership." + key + "Value");
              return (
                <div key={key} className="flex items-center justify-center gap-4 px-2">
                  <Icon aria-hidden="true" className="h-8 w-8 shrink-0 text-[#E29800] sm:h-9 sm:w-9" strokeWidth={1.5} />
                  <div className="flex flex-col-reverse">
                    <dt className="mt-1 text-[13px] leading-tight text-muted-foreground sm:text-[14px]">{t("leadership." + key + "Label")}</dt>
                    <dd>
                      <MetricCounter
                        value={Number(value.replace(/[^\d]/g, ""))}
                        suffix={value.replace(/[\d\s]/g, "")}
                        duration={2.4}
                        className="font-barlow text-[30px] font-bold leading-none text-[#D99400] sm:text-[38px]"
                      />
                    </dd>
                  </div>
                </div>
              );
            })}
          </dl>
          {leaders.length > 0 ? (
            <div className="mt-16 border-t border-[#F9B217]/20 pt-12">
              <p className={cn(label, "text-[#A86F00]")}>{t("leadership.teamEyebrow")}</p>
              <h3 className={cn(displayHeading, "mt-3 text-[22px] leading-[1.2] sm:text-[26px]")}>{t("leadership.teamHeading")}</h3>
              <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {leaders.map((leader) => {
                  const avatarUrl = leader.avatar?.path ? resolveCmsFileUrl(leader.avatar.path) : null;
                  const bio = leader.bio ? stripHtml(leader.bio) : null;
                  return (
                    <li key={leader.id} className="group flex h-full flex-col items-center rounded-[22px] border border-[#F9B217]/15 bg-white/85 p-6 text-center shadow-[0_24px_50px_-28px_rgba(176,118,0,0.3)] backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-[#F9B217]/50 hover:shadow-[0_24px_50px_-20px_rgba(176,118,0,0.4)]">
                      <span className="relative h-28 w-28 overflow-hidden rounded-full border-4 border-[#F9B217]/25 bg-[#F9B217]/10">
                        {avatarUrl ? (
                          <Image src={avatarUrl} alt={leader.name} fill sizes="112px" className="object-cover transition duration-500 ease-out group-hover:scale-110" />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center font-barlow text-[26px] font-semibold text-[#D99400]">{getInitials(leader.name)}</span>
                        )}
                      </span>
                      <h4 className={cn(displayHeading, "mt-5 text-[18px] leading-[1.25]")}>{leader.name}</h4>
                      {leader.position ? <p className={cn(label, "mt-2 text-[#A86F00]")}>{leader.position}</p> : null}
                      {bio ? <p className="mt-3 line-clamp-3 text-[13px] leading-[1.7] text-muted-foreground">{bio}</p> : null}
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </Reveal>
      </section>

      <CtaCinematic heading1={t("cta.heading1")} heading2={t("cta.heading2")} description={t("cta.description")} primaryHref="/contact?type=consultation" primaryLabel={t("cta.primaryButton")} secondaryHref="/case-studies" secondaryLabel={t("cta.secondaryButton")} />
    </>
  );
}
