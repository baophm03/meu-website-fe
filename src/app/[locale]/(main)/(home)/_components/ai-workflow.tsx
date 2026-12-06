import type { ReactNode } from "react";
import {
  ArrowDown,
  ArrowRight,
  Bell,
  Bot,
  ChartColumn,
  ChartColumnIncreasing,
  ChevronUp,
  CircleCheck,
  ClipboardCheck,
  CodeXml,
  Combine,
  Database,
  Download,
  Ellipsis,
  Eraser,
  Eye,
  FilePlus2,
  FileText,
  Layers,
  Lightbulb,
  Network,
  PencilLine,
  RefreshCw,
  Scale,
  ScanSearch,
  Settings2,
  Shapes,
  SquareCheckBig,
  Target,
  TrendingUp,
  Trophy,
  UserCheck,
  UserRound,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/shared/reveal";
import { ScrollReveal } from "@/components/shared/scroll-reveal";
import { useTranslations } from "next-intl";

const shell = "container";
const displayHeading = "font-barlow font-bold tracking-[-0.035em] text-balance";
const cyanGlow = "shadow-[0_0_10px_2px_rgba(0,240,255,0.7)]";

function Section({ id,
  className,
  children,
  labelledBy }: {
    id?: string;
    className?: string;
    children: ReactNode;
    labelledBy?: string;
  }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("relative scroll-mt-20 overflow-hidden py-16 text-white sm:py-20 lg:py-24", className)}>
      <Reveal className={shell}>{children}</Reveal>
    </section>
  );
}

function SectionHead({ id, title, summary }: { id?: string; title: ReactNode; summary?: string }) {
  return (
    <div className="mb-12 flex flex-col gap-6 sm:mb-14 lg:mb-16 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
      <div className="max-w-[720px]">
        <h2 id={id} className={cn(displayHeading, "text-[30px] leading-[1.08] text-white sm:text-[38px] lg:text-[44px]")}>{title}</h2>
        <span aria-hidden="true" className="mt-6 block h-1 w-32 rounded-full bg-gradient-to-r from-[#00f0ff] via-[#00f0ff]/50 to-transparent" />
      </div>
      {summary ? (
        <p className="max-w-md shrink-0 border-l border-white/15 pl-5 text-[14px] leading-[1.7] text-white/55 sm:text-[15px]">{summary}</p>
      ) : null}
    </div>
  );
}

/** Flow connector: vertical on small screens, horizontal on xl. */
function FlowArrow() {
  return (
    <div aria-hidden="true" className="relative flex items-center justify-center py-3 xl:py-0">
      <span className="relative mx-auto block h-9 w-px bg-white/15 xl:hidden">
        <span className={cn("absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#00f0ff] animate-[ai-flow-y_1.9s_ease-in-out_infinite] motion-reduce:hidden", cyanGlow)} />
        <ArrowDown className="absolute -bottom-1 left-1/2 h-3.5 w-3.5 -translate-x-1/2 translate-y-1/2 text-[#00f0ff]" />
      </span>
      <span className="relative hidden h-px w-full bg-white/15 xl:block">
        <span className={cn("absolute -top-[3px] left-0 h-1.5 w-1.5 rounded-full bg-[#00f0ff] animate-[ai-flow-x_1.9s_ease-in-out_infinite] motion-reduce:hidden", cyanGlow)} />
        <ArrowRight className="absolute -right-1 top-1/2 h-3.5 w-3.5 -translate-y-1/2 translate-x-1/2 text-[#00f0ff]" />
      </span>
    </div>
  );
}

type FlowItem = { icon: LucideIcon; label: string };

function FlowCard({ icon: Icon, title, items, more }: { icon: LucideIcon; title: string; items: FlowItem[]; more?: boolean }) {
  return (
    <div
      data-flow
      className="group mx-auto w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.035] p-5 backdrop-blur-sm transition duration-300 hover:border-[#00f0ff]/35 hover:bg-[#00f0ff]/[0.05] hover:shadow-[0_0_50px_-18px_rgba(0,240,255,0.45)] xl:max-w-none xl:p-4 2xl:p-5"
    >
      <div className="flex items-center gap-3 border-b border-white/10 pb-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-[#00f0ff]/30 bg-[#00f0ff]/10 text-[#00f0ff]">
          <Icon aria-hidden="true" className="h-4 w-4" />
        </span>
        <strong className="text-[14px] font-semibold leading-tight text-white 2xl:text-[15px]">{title}</strong>
      </div>
      <ul className="mt-4 flex flex-col gap-2.5">
        {items.map(({ icon: ItemIcon, label }) => (
          <li key={label} className="flex items-center gap-2.5 text-[12.5px] leading-snug text-white/70">
            <span className="grid size-6 shrink-0 place-items-center rounded-md border border-white/10 bg-white/[0.05] text-[#00f0ff]/80">
              <ItemIcon aria-hidden="true" className="h-3.5 w-3.5" />
            </span>
            {label}
          </li>
        ))}
        {more ? (
          <li aria-hidden="true" className="pl-1 text-white/35">
            <Ellipsis className="h-4 w-4" />
          </li>
        ) : null}
      </ul>
    </div>
  );
}

// Orbit positions (percent of the core square) for the 5 AI capabilities
const CORE_NODES = [
  { icon: Shapes, x: 14, y: 30, tone: "border-sky-400/50 bg-[#06111a]/90 text-sky-300 shadow-[0_0_16px_-4px_rgba(56,189,248,0.85)]" },
  { icon: ChartColumn, x: 50, y: 10, tone: "border-violet-400/50 bg-[#100a1c]/90 text-violet-300 shadow-[0_0_16px_-4px_rgba(167,139,250,0.85)]" },
  { icon: ScanSearch, x: 86, y: 30, tone: "border-fuchsia-400/50 bg-[#170a17]/90 text-fuchsia-300 shadow-[0_0_16px_-4px_rgba(232,121,249,0.85)]" },
  { icon: Lightbulb, x: 78, y: 82, tone: "border-amber-400/50 bg-[#171006]/90 text-amber-300 shadow-[0_0_16px_-4px_rgba(251,191,36,0.85)]" },
  { icon: TrendingUp, x: 22, y: 82, tone: "border-emerald-400/50 bg-[#06150f]/90 text-emerald-300 shadow-[0_0_16px_-4px_rgba(52,211,153,0.85)]" },
] as const;

function AiCore({ labels }: { labels: string[] }) {
  return (
    <div data-flow className="relative mx-auto aspect-square w-full max-w-[340px] xl:max-w-none">
      <div aria-hidden="true" className="absolute inset-[18%] rounded-full bg-[#00f0ff]/20 blur-[50px]" />
      <div aria-hidden="true" className="absolute inset-[4%] rounded-full border border-[#00f0ff]/15" />
      <div aria-hidden="true" className="absolute inset-[20%] rounded-full border border-dashed border-[#00f0ff]/30 animate-[spin_40s_linear_infinite] motion-reduce:animate-none" />

      <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        {CORE_NODES.map(({ x, y }) => (
          <line key={`${x}-${y}`} x1="50" y1="50" x2={x} y2={y} stroke="rgba(0,240,255,0.28)" strokeWidth="0.4" strokeDasharray="1.5 1.5" />
        ))}
      </svg>

      {/* Chip on stacked isometric plates */}
      <div aria-hidden="true" className="absolute left-1/2 top-[58%] w-[46%] -translate-x-1/2 -translate-y-1/2">
        <div className="aspect-square w-full rotate-45 scale-y-[0.55] rounded-2xl border border-[#00f0ff]/30 bg-[#00f0ff]/[0.06] shadow-[0_0_40px_-6px_rgba(0,240,255,0.55)]" />
      </div>
      <div className="absolute left-1/2 top-1/2 grid size-[30%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl border border-[#00f0ff]/70 bg-[linear-gradient(145deg,#0b2a33,#061217)] shadow-[0_0_40px_-4px_rgba(0,240,255,0.75),inset_0_0_24px_rgba(0,240,255,0.25)]">
        <span aria-hidden="true" className="absolute -inset-1 rounded-2xl bg-[#00f0ff]/20 animate-[ai-pulse-ring_2.4s_ease-out_infinite] motion-reduce:hidden" />
        <span className="relative font-barlow text-[clamp(22px,2.4vw,40px)] font-bold leading-none text-white [text-shadow:0_0_18px_rgba(0,240,255,0.9)]">AI</span>
      </div>

      <ul>
        {CORE_NODES.map(({ icon: NodeIcon, x, y, tone }, index) => (
          <li
            key={labels[index]}
            className="absolute flex w-[84px] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 text-center"
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            <span className={cn("grid size-9 place-items-center rounded-full border", tone)}>
              <NodeIcon aria-hidden="true" className="h-4 w-4" />
            </span>
            <span className="text-[10.5px] font-medium leading-tight text-white/80 2xl:text-[11.5px]">{labels[index]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BranchCard({ tone, icon: Icon, label, note, items }: { tone: "auto" | "human"; icon: LucideIcon; label: string; note?: string; items: FlowItem[] }) {
  const isAuto = tone === "auto";
  return (
    <div className={cn("relative rounded-xl border bg-white/[0.035] p-4 pt-6 backdrop-blur-sm", isAuto ? "border-emerald-400/25" : "border-amber-400/25")}>
      <span
        className={cn(
          "absolute -top-3 left-3 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[10.5px] font-semibold leading-none",
          isAuto ? "border-emerald-400/40 bg-[#06150f] text-emerald-300" : "border-amber-400/40 bg-[#171006] text-amber-300",
        )}
      >
        <Icon aria-hidden="true" className="h-3 w-3" />
        {label}
        {note ? <span className="font-normal opacity-70">{note}</span> : null}
      </span>
      <ul className="flex flex-col gap-2">
        {items.map(({ icon: ItemIcon, label: itemLabel }) => (
          <li key={itemLabel} className="flex items-center gap-2.5 text-[12px] leading-snug text-white/70">
            <ItemIcon aria-hidden="true" className={cn("h-3.5 w-3.5 shrink-0", isAuto ? "text-emerald-300/80" : "text-amber-300/80")} />
            {itemLabel}
          </li>
        ))}
      </ul>
    </div>
  );
}

function DataViz() {
  return (
    <div aria-hidden="true" className="relative h-20 w-24 shrink-0">
      <div className="absolute inset-y-1 left-0 w-16 -skew-y-6 rounded-md border border-[#00f0ff]/20 bg-[#00f0ff]/[0.05]" />
      <div className="absolute bottom-1 right-0 flex h-16 items-end gap-1">
        {[32, 48, 40, 64, 86].map((height) => (
          <span key={height} className="w-2.5 rounded-t-sm bg-gradient-to-t from-[#00f0ff]/15 to-[#00f0ff]/85" style={{ height: `${height}%` }} />
        ))}
      </div>
    </div>
  );
}

function BotViz() {
  return (
    <div aria-hidden="true" className="relative h-20 w-24 shrink-0">
      <div className="absolute inset-3 rounded-full bg-[#00f0ff]/25 blur-xl" />
      <div className="absolute left-0 top-1 flex w-12 flex-col gap-1 rounded-md border border-white/15 bg-white/[0.06] p-1.5">
        <span className="h-0.5 w-full rounded bg-white/40" />
        <span className="h-0.5 w-2/3 rounded bg-white/25" />
      </div>
      <span className="absolute bottom-0 right-1 grid size-14 place-items-center rounded-full border border-[#00f0ff]/40 bg-[#061217] text-[#00f0ff] shadow-[0_0_24px_-4px_rgba(0,240,255,0.7)]">
        <Bot className="h-7 w-7" />
      </span>
    </div>
  );
}

function FlowViz() {
  return (
    <div aria-hidden="true" className="relative h-20 w-24 shrink-0">
      <span className="absolute left-0 top-1 h-6 w-9 rounded border border-[#00f0ff]/40 bg-[#00f0ff]/10" />
      <span className="absolute right-0 top-1 h-6 w-9 rounded border border-[#00f0ff]/40 bg-[#00f0ff]/10" />
      <span className="absolute left-[18px] top-7 h-5 w-px bg-[#00f0ff]/40" />
      <span className="absolute right-[18px] top-7 h-5 w-px bg-[#00f0ff]/40" />
      <span className="absolute left-[18px] right-[18px] top-12 h-px bg-[#00f0ff]/40" />
      <span className="absolute bottom-0 left-1/2 grid size-8 -translate-x-1/2 place-items-center rounded-md border border-emerald-400/50 bg-emerald-400/15 text-emerald-300 shadow-[0_0_18px_-4px_rgba(52,211,153,0.7)]">
        <SquareCheckBig className="h-4 w-4" />
      </span>
    </div>
  );
}

const LAYER_ICONS = [Database, Bot, Workflow] as const;
const LAYER_VIZ = [DataViz, BotViz, FlowViz] as const;
const BENEFIT_ICONS = [Zap, Target, ChartColumnIncreasing] as const;

const withIcons = (raw: string, icons: readonly LucideIcon[]): FlowItem[] =>
  raw.split("·").map((label, index) => ({ icon: icons[index % icons.length], label: label.trim() }));

export function AiWorkflow() {
  const t = useTranslations("home.aiWorkflow");
  const sources = withIcons(t("sourcesItems"), [Database, FileText, CodeXml, UserRound]);
  const processSteps = withIcons(t("processItems"), [Download, Eraser, Settings2, Combine]);
  const decision = withIcons(t("decisionItems"), [ClipboardCheck, Scale, Trophy, CircleCheck]);
  const autoActions = withIcons(t("autoItems"), [FilePlus2, RefreshCw, Bell, ChartColumn]);
  const approvalActions = withIcons(t("approvalItems"), [Eye, UserCheck, PencilLine]);
  const coreLabels = t("coreItems").split("·").map((item) => item.trim());
  const layers = [
    [t("layer1Title"), t("layer1Desc")],
    [t("layer2Title"), t("layer2Desc")],
    [t("layer3Title"), t("layer3Desc")],
  ];
  const benefits = [
    [t("benefit1Title"), t("benefit1Desc")],
    [t("benefit2Title"), t("benefit2Desc")],
    [t("benefit3Title"), t("benefit3Desc")],
  ];

  return (
    <Section id="ai" labelledBy="ai-title" className="relative overflow-hidden">
      {/* ambient glow behind the pipeline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 h-[420px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#00f0ff]/[0.07] blur-[120px]"
      />

      <SectionHead id="ai-title" title={t("heading")} summary={t("summary")} />

      {/* Pipeline: sources → normalize → AI core → decision support → automation, with a feedback loop */}
      <ScrollReveal itemSelector="[data-flow]" y={32} stagger={0.12}>
        <div className="grid xl:grid-cols-[minmax(0,1fr)_32px_minmax(0,1fr)_32px_minmax(0,1.4fr)_32px_minmax(0,1fr)_32px_minmax(0,1.3fr)] xl:items-center 2xl:grid-cols-[minmax(0,1fr)_32px_minmax(0,1fr)_32px_minmax(0,1.35fr)_32px_minmax(0,1fr)_32px_minmax(0,1.8fr)]">
          <FlowCard icon={Database} title={t("sourcesTitle")} items={sources} more />
          <FlowArrow />
          <FlowCard icon={Settings2} title={t("processTitle")} items={processSteps} />
          <FlowArrow />
          <AiCore labels={coreLabels} />
          <FlowArrow />
          <FlowCard icon={Scale} title={t("decisionTitle")} items={decision} />
          <FlowArrow />

          <div data-flow className="mx-auto flex w-full max-w-md flex-col items-center gap-6 xl:max-w-none xl:gap-5 2xl:flex-row 2xl:gap-0">
            <div className="relative grid size-28 shrink-0 place-items-center xl:size-24 2xl:size-28">
              <span aria-hidden="true" className="absolute inset-[15%] rotate-45 rounded-xl border border-[#00f0ff]/50 bg-[#00f0ff]/[0.08] shadow-[0_0_40px_-8px_rgba(0,240,255,0.7)]" />
              <span className="relative flex w-[76px] flex-col items-center gap-1 text-center">
                <Network aria-hidden="true" className="h-4 w-4 text-[#00f0ff]" />
                <strong className="text-[11px] font-semibold leading-tight text-white">{t("automationTitle")}</strong>
              </span>
            </div>
            <div aria-hidden="true" className="relative hidden w-5 shrink-0 self-stretch 2xl:block">
              <span className="absolute left-0 top-1/2 h-px w-1/2 bg-white/20" />
              <span className="absolute bottom-[24%] left-1/2 right-0 top-[24%] rounded-l-md border-y border-l border-white/20" />
            </div>
            <div className="flex w-full min-w-0 flex-1 flex-col gap-6">
              <BranchCard tone="auto" icon={CircleCheck} label={t("autoLabel")} items={autoActions} />
              <BranchCard tone="human" icon={UserRound} label={t("approvalLabel")} note={t("approvalNote")} items={approvalActions} />
            </div>
          </div>
        </div>

        <div className="relative mt-8 flex justify-center xl:mt-4">
          <div aria-hidden="true" className="absolute inset-x-[8%] -top-1 bottom-1/2 hidden rounded-b-2xl border-x border-b border-[#00f0ff]/25 xl:block">
            <ChevronUp className="absolute -left-[7.5px] -top-2 h-3.5 w-3.5 text-[#00f0ff]" />
            <span className={cn("absolute -bottom-[3px] h-1.5 w-1.5 rounded-full bg-[#00f0ff] animate-[ai-flow-x_3.2s_ease-in-out_infinite] [animation-direction:reverse] motion-reduce:hidden", cyanGlow)} />
          </div>
          <span data-flow className="relative mt-6 inline-flex items-center gap-2.5 rounded-full border border-[#00f0ff]/35 bg-[#061217] px-5 py-2.5 text-[12.5px] font-medium text-white/85 shadow-[0_0_30px_-10px_rgba(0,240,255,0.6)]">
            <RefreshCw aria-hidden="true" className="h-4 w-4 text-[#00f0ff] animate-[spin_6s_linear_infinite] motion-reduce:animate-none" />
            {t("feedbackLoop")}
          </span>
        </div>
      </ScrollReveal>

      {/* Application layers */}
      <ScrollReveal y={28} className="mt-16 lg:mt-20">
        <h3 className={cn(displayHeading, "flex items-center gap-3 text-[20px] leading-[1.2] text-white sm:text-[24px]")}>
          <Layers aria-hidden="true" className="h-6 w-6 text-[#00f0ff]" />
          {t("layersTitle")}
        </h3>
      </ScrollReveal>
      <ScrollReveal itemSelector="[data-layer]" y={28} stagger={0.12}>
        <div className="mt-7 grid gap-5 lg:grid-cols-3">
          {layers.map(([layerTitle, layerDesc], index) => {
            const LayerIcon = LAYER_ICONS[index];
            const LayerViz = LAYER_VIZ[index];
            return (
              <div
                key={layerTitle}
                data-layer
                className="group flex items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm transition duration-300 hover:border-[#00f0ff]/35 hover:bg-[#00f0ff]/[0.05] hover:shadow-[0_0_50px_-18px_rgba(0,240,255,0.45)] sm:p-7"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.06] text-[#00f0ff] transition duration-300 group-hover:border-[#00f0ff]/40 group-hover:bg-[#00f0ff]/15">
                      <LayerIcon aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <strong className="text-[16px] font-medium leading-[1.3] text-white sm:text-[17px]">{layerTitle}</strong>
                  </div>
                  <p className="text-[13px] leading-[1.65] text-white/55 sm:text-[14px]">{layerDesc}</p>
                </div>
                <div className="hidden sm:block">
                  <LayerViz />
                </div>
              </div>
            );
          })}
        </div>
      </ScrollReveal>

      {/* Outcomes */}
      <ScrollReveal y={24} className="mt-8 lg:mt-10">
        <ul className="grid divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {benefits.map(([benefitTitle, benefitDesc], index) => {
            const BenefitIcon = BENEFIT_ICONS[index];
            return (
              <li key={benefitTitle} className="flex items-center gap-4 px-6 py-5 sm:px-7">
                <span className="grid size-11 shrink-0 place-items-center rounded-full border border-[#00f0ff]/35 bg-[#00f0ff]/10 text-[#00f0ff] shadow-[0_0_20px_-6px_rgba(0,240,255,0.7)]">
                  <BenefitIcon aria-hidden="true" className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <strong className="block text-[15px] font-semibold leading-tight text-white">{benefitTitle}</strong>
                  <p className="mt-1 text-[12.5px] leading-snug text-white/55">{benefitDesc}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </ScrollReveal>
    </Section>
  );
}
