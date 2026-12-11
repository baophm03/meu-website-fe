import type { ReactNode } from "react";
import {
  ArrowDown,
  ArrowRight,
  Bell,
  Bot,
  ChartColumn,
  ChartColumnIncreasing,
  ChevronRight,
  CircleCheck,
  ClipboardCheck,
  CodeXml,
  Combine,
  Database,
  Download,
  Eraser,
  Eye,
  FilePlus2,
  FileText,
  Lightbulb,
  PencilLine,
  RefreshCw,
  Scale,
  ScanSearch,
  Settings2,
  Shapes,
  Target,
  TrendingUp,
  Trophy,
  UserCheck,
  UserRound,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { ScrollReveal } from "@/components/shared/scroll-reveal";

const shell = "container";
const displayHeading = "font-barlow font-bold tracking-[-0.035em] text-balance";
const cyan = "text-[#00f0ff]";
/** Animated dashed stroke - reads as data moving along the connector. */
const flowStroke = "animate-[ai-dash_1.4s_linear_infinite] motion-reduce:animate-none";

type FlowItem = { icon: LucideIcon; label: string };

const withIcons = (raw: string, icons: readonly LucideIcon[]): FlowItem[] =>
  raw.split("·").map((label, index) => ({ icon: icons[index % icons.length], label: label.trim() }));

function StageHead({ label, title, caption }: { label: string; title: string; caption: string }) {
  return (
    <div>
      <p className={cn("font-barlow text-[15px] font-semibold", cyan)}>{label}</p>
      <h3 className={cn(displayHeading, "mt-1 text-[24px] leading-[1.15] xl:text-[28px]")}>{title}</h3>
      <p className="mt-2 max-w-[340px] text-[13.5px] leading-[1.6] text-white/55">{caption}</p>
    </div>
  );
}

function ItemRow({ icon: Icon, label, tone = "auto" }: FlowItem & { tone?: "auto" | "human" }) {
  return (
    <li className="flex items-center gap-3 border border-white/10 bg-[#070b1d] px-3.5 py-3 text-[13.5px] leading-snug text-white/80">
      <Icon aria-hidden="true" className={cn("h-4 w-4 shrink-0", tone === "human" ? "text-amber-300" : cyan)} />
      {label}
    </li>
  );
}

function Chip({ icon: Icon, label }: FlowItem) {
  return (
    <li className="inline-flex items-center gap-2 border border-white/12 bg-white/[0.04] px-3 py-2 text-[12.5px] text-white/80">
      <Icon aria-hidden="true" className={cn("h-3.5 w-3.5 shrink-0", cyan)} />
      {label}
    </li>
  );
}

/** The AI engine at the heart of the processing stage, drawn as a robot head. */
function RobotMark({ label }: { label: string }) {
  return (
    <span className="relative grid size-28 place-items-center">
      <span aria-hidden="true" className="absolute inset-2 rounded-full bg-[#00f0ff]/20 blur-2xl" />
      <span aria-hidden="true" className="absolute inset-0 rounded-full border border-[#00f0ff]/25" />
      <svg role="img" aria-label={label} viewBox="0 0 96 96" className="relative h-[88px] w-[88px]">
        <line x1="48" y1="10" x2="48" y2="24" stroke="#00f0ff" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="48" cy="9" r="4.5" fill="#00f0ff" className="animate-pulse motion-reduce:animate-none" />
        <rect x="10" y="44" width="8" height="18" rx="3" fill="#0b2a36" stroke="#00f0ff" strokeOpacity="0.7" strokeWidth="1.5" />
        <rect x="78" y="44" width="8" height="18" rx="3" fill="#0b2a36" stroke="#00f0ff" strokeOpacity="0.7" strokeWidth="1.5" />
        <rect x="18" y="24" width="60" height="52" rx="14" fill="#04121a" stroke="#00f0ff" strokeWidth="2" />
        <rect x="26" y="36" width="44" height="20" rx="10" fill="#00f0ff" fillOpacity="0.12" stroke="#00f0ff" strokeOpacity="0.5" strokeWidth="1.25" />
        <circle cx="38" cy="46" r="4.5" fill="#00f0ff" />
        <circle cx="58" cy="46" r="4.5" fill="#00f0ff" />
        <path d="M38 65 h20" stroke="#00f0ff" strokeOpacity="0.7" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="34" y="76" width="28" height="8" rx="3" fill="#0b2a36" stroke="#00f0ff" strokeOpacity="0.6" strokeWidth="1.5" />
      </svg>
    </span>
  );
}

/** Vertical connector used between stages on small screens. */
function DownConnector() {
  return (
    <div aria-hidden="true" className="flex justify-center py-4 lg:hidden">
      <span className="relative block h-10 w-px">
        <svg className="absolute inset-0 h-full w-px overflow-visible" preserveAspectRatio="none" viewBox="0 0 1 40">
          <line x1="0.5" y1="0" x2="0.5" y2="40" stroke="#00f0ff" strokeOpacity="0.6" strokeDasharray="3 5" className={flowStroke} />
        </svg>
        <ArrowDown className={cn("absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2", cyan)} />
      </span>
    </div>
  );
}

/** Curves from evenly spaced rows (y = row centers, in %) to a single point, or the reverse. */
function Connector({ from, to }: { from: number[]; to: number[] }) {
  const paths = from.flatMap((y1) => to.map((y2) => `M0 ${y1} C50 ${y1} 50 ${y2} 100 ${y2}`));
  return (
    <svg aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
      {paths.map((d) => (
        <path key={d} d={d} fill="none" stroke="#00f0ff" strokeOpacity="0.55" strokeWidth="1.25" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" className={flowStroke} />
      ))}
    </svg>
  );
}

function ArrowLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-4 text-[11px] font-bold uppercase tracking-[0.1em] text-white transition hover:text-primary-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-light"
    >
      {children}
      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 motion-reduce:transform-none" />
    </Link>
  );
}

const LAYER_ICONS = [Database, Bot, Workflow] as const;
const BENEFIT_ICONS = [Zap, Target, ChartColumnIncreasing] as const;

export function AiWorkflow() {
  const t = useTranslations("home.aiWorkflow");
  const sources = withIcons(t("sourcesItems"), [Database, FileText, CodeXml, UserRound]);
  const processSteps = withIcons(t("processItems"), [Download, Eraser, Settings2, Combine]);
  const capabilities = withIcons(t("coreItems"), [Shapes, ChartColumn, ScanSearch, Lightbulb, TrendingUp]);
  const decisions = withIcons(t("decisionItems"), [ClipboardCheck, Scale, Trophy, CircleCheck]);
  const autoActions = withIcons(t("autoItems"), [FilePlus2, RefreshCw, Bell, ChartColumn]);
  const approvalActions = withIcons(t("approvalItems"), [Eye, UserCheck, PencilLine]);
  const sourceCenters = sources.map((_, index) => ((index + 0.5) / sources.length) * 100);
  const layers = [1, 2, 3].map((n) => ({ title: t(`layer${n}Title`), desc: t(`layer${n}Desc`) }));
  const benefits = [1, 2, 3].map((n) => ({ title: t(`benefit${n}Title`), desc: t(`benefit${n}Desc`) }));

  const inputHead = <StageHead label={t("inputLabel")} title={t("sourcesTitle")} caption={t("inputCaption")} />;
  const processHead = <StageHead label={t("processLabel")} title={t("coreTitle")} caption={t("processCaption")} />;
  const outputHead = <StageHead label={t("outputLabel")} title={t("outputTitle")} caption={t("outputCaption")} />;

  const inputList = (
    <ul className="grid gap-3">
      {sources.map((item) => <ItemRow key={item.label} {...item} />)}
    </ul>
  );

  const processPanel = (
    <div className="relative flex h-full flex-col border border-[#00f0ff]/30 bg-[#00f0ff]/[0.03] p-6 shadow-[0_0_80px_-40px_rgba(0,240,255,0.6)] xl:p-7">
      <p className="text-[13px] font-semibold text-white">{t("processTitle")}</p>
      <ol className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-2">
        {processSteps.map(({ icon: Icon, label }, index) => (
          <li key={label} className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 border border-white/12 bg-[#070b1d] px-2.5 py-1.5 text-[12.5px] text-white/80">
              <Icon aria-hidden="true" className={cn("h-3.5 w-3.5", cyan)} />
              {label}
            </span>
            {index < processSteps.length - 1 ? <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 text-white/35" /> : null}
          </li>
        ))}
      </ol>

      <div aria-hidden="true" className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-white/10" />
        <ArrowDown className={cn("h-4 w-4", cyan)} />
        <span className="h-px flex-1 bg-white/10" />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <RobotMark label={t("coreTitle")} />
        <ul className="mt-6 flex flex-wrap justify-center gap-2">
          {capabilities.map((item) => <Chip key={item.label} {...item} />)}
        </ul>
      </div>
    </div>
  );

  const decisionBlock = (
    <div className="flex h-full flex-col justify-center border border-white/10 bg-white/[0.02] p-5">
      <p className="mb-3 flex items-center gap-2 text-[13px] font-semibold text-white">
        <Scale aria-hidden="true" className={cn("h-4 w-4", cyan)} />
        {t("decisionTitle")}
      </p>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {decisions.map((item) => <ItemRow key={item.label} {...item} />)}
      </ul>
    </div>
  );

  const automationBlock = (
    <div className="flex h-full flex-col justify-center border border-white/10 bg-white/[0.02] p-5">
      <p className="mb-3 flex items-center gap-2 text-[13px] font-semibold text-white">
        <Workflow aria-hidden="true" className={cn("h-4 w-4", cyan)} />
        {t("automationTitle")}
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 flex flex-wrap items-center gap-x-1.5 text-[12px] text-white/60">
            <CircleCheck aria-hidden="true" className={cn("h-3.5 w-3.5", cyan)} />
            {t("autoLabel")}
          </p>
          <ul className="grid gap-2">
            {autoActions.map((item) => <ItemRow key={item.label} {...item} />)}
          </ul>
        </div>
        <div>
          <p className="mb-2 flex flex-wrap items-center gap-x-1.5 text-[12px] text-white/60">
            <UserRound aria-hidden="true" className="h-3.5 w-3.5 text-amber-300" />
            {t("approvalLabel")} <span className="text-white/40">{t("approvalNote")}</span>
          </p>
          <ul className="grid gap-2">
            {approvalActions.map((item) => <ItemRow key={item.label} {...item} tone="human" />)}
          </ul>
        </div>
      </div>
    </div>
  );

  const feedback = (
    <p className="flex items-center justify-center gap-2.5 text-[13px] text-white/60">
      <RefreshCw aria-hidden="true" className={cn("h-4 w-4", cyan)} />
      {t("feedbackLoop")}
    </p>
  );

  return (
    <section id="ai" aria-labelledby="ai-title" className="relative scroll-mt-20 py-16 text-white sm:py-24 lg:py-[128px]">
      <div className={shell}>
        <div className="mb-12 flex flex-col gap-8 sm:mb-16 lg:mb-20 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <h2 id="ai-title" className={cn(displayHeading, "max-w-[760px] text-[34px] leading-[1.04] sm:text-[46px] lg:text-[62px]")}>
            {t("heading")}
          </h2>
          <div className="flex max-w-md shrink-0 flex-col items-start gap-6">
            <p className="text-[15px] leading-[1.7] text-white/60">{t("summary")}</p>
            <ArrowLink href="/contact?type=consultation">{t("assessLink")}</ArrowLink>
          </div>
        </div>

        <ScrollReveal y={32}>
          {/* Desktop: Input → Processing → Output with data-flow connectors */}
          <div className="hidden lg:block">
            <div className="grid grid-cols-[minmax(0,0.72fr)_64px_minmax(0,1fr)_64px_minmax(0,1.4fr)] gap-y-8">
              {inputHead}
              <span />
              {processHead}
              <span />
              {outputHead}

              <div className="relative self-center">
                {inputList}
                <div className="absolute left-full top-0 h-full w-16">
                  <Connector from={sourceCenters} to={[50]} />
                </div>
              </div>
              <span />
              {processPanel}
              <div className="relative">
                <Connector from={[50]} to={[25, 75]} />
              </div>
              <div className="grid grid-rows-2 gap-4">
                {decisionBlock}
                {automationBlock}
              </div>
            </div>

            <div className="relative mt-8 border-t border-dashed border-[#00f0ff]/30 pt-5">
              <span aria-hidden="true" className="absolute -top-px left-0 h-3 w-px bg-[#00f0ff]/50" />
              <span aria-hidden="true" className="absolute -top-px right-0 h-3 w-px bg-[#00f0ff]/50" />
              {feedback}
            </div>
          </div>

          {/* Mobile / tablet: the same flow, stacked */}
          <div className="lg:hidden">
            {inputHead}
            <div className="mt-5">{inputList}</div>
            <DownConnector />
            {processHead}
            <div className="mt-5">{processPanel}</div>
            <DownConnector />
            {outputHead}
            <div className="mt-5 grid gap-4">
              {decisionBlock}
              {automationBlock}
            </div>
            <div className="mt-8 border-t border-dashed border-[#00f0ff]/30 pt-5">{feedback}</div>
          </div>
        </ScrollReveal>

        <ScrollReveal y={28} className="mt-16 lg:mt-24">
          <h3 className={cn(displayHeading, "text-[24px] leading-[1.2] sm:text-[30px]")}>{t("layersTitle")}</h3>
          <div className="mt-8 grid border-t border-white/10 lg:grid-cols-3">
            {layers.map((layer, index) => {
              const LayerIcon = LAYER_ICONS[index];
              return (
                <div
                  key={layer.title}
                  className="border-b border-white/10 py-8 lg:border-b-0 lg:px-8 lg:py-10 lg:first:pl-0 lg:[&:not(:last-child)]:border-r"
                >
                  <LayerIcon aria-hidden="true" className={cn("h-6 w-6", cyan)} />
                  <strong className="mt-5 block text-[18px] font-semibold leading-tight text-white">{layer.title}</strong>
                  <p className="mt-3 max-w-[360px] text-[14px] leading-[1.7] text-white/55">{layer.desc}</p>
                </div>
              );
            })}
          </div>

          <ul className="grid gap-6 border-t border-white/10 pt-8 sm:grid-cols-3 lg:pt-10">
            {benefits.map((benefit, index) => {
              const BenefitIcon = BENEFIT_ICONS[index];
              return (
                <li key={benefit.title} className="flex items-start gap-4">
                  <BenefitIcon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary-light" />
                  <div>
                    <strong className="block font-barlow text-[20px] font-semibold leading-tight text-white">{benefit.title}</strong>
                    <p className="mt-1 text-[13.5px] leading-[1.6] text-white/55">{benefit.desc}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </ScrollReveal>
      </div>
    </section>
  );
}
