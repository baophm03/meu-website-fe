import { useTranslations } from "next-intl";
import { Award, Building2, Handshake, MessageSquareHeart, Users } from "lucide-react";
import { MetricCounter } from "@/components/shared/metric-counter";
import { ScrollReveal } from "@/components/shared/scroll-reveal";

export function ProofStrip() {
  const t = useTranslations("home.proof");
  const metrics = [
    { value: 10, suffix: "+", label: t("m1Label"), Icon: Building2 },
    { value: 20, suffix: "+", label: t("m3Label"), Icon: Award },
    { value: 100, suffix: "+", label: t("m2Label"), Icon: Users },
    { value: 100, suffix: "+", label: t("m4Label"), Icon: Handshake },
    { value: 95, suffix: "%", label: t("m5Label"), Icon: MessageSquareHeart },
  ];

  return (
    <section aria-labelledby="proof-title" className="py-16 text-white sm:py-24 lg:py-28">
      <div className="container">
        <ScrollReveal y={28}>
          <h2 id="proof-title" className="max-w-[760px] text-balance font-barlow text-[36px] font-bold leading-[1.02] tracking-[-0.03em] sm:text-[48px] xl:text-[60px]">
            {t("heading")}
          </h2>
          <p className="mt-5 max-w-[520px] text-[15px] leading-[1.7] text-white/60 sm:text-[16px]">{t("summary")}</p>
        </ScrollReveal>

        <ScrollReveal itemSelector="[data-metric]" y={24} stagger={0.1}>
          <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 sm:gap-x-10 lg:mt-16 lg:grid-cols-5 lg:gap-x-8">
            {metrics.map(({ Icon, ...metric }) => (
              <div key={metric.label} data-metric className="group relative flex cursor-default flex-col-reverse justify-end gap-3 border-t border-white/12 pt-6">
                <span
                  aria-hidden
                  className="absolute -top-px left-0 h-px w-full origin-left scale-x-0 bg-[#00f0ff] shadow-[0_0_12px_rgba(0,240,255,0.8)] transition-transform duration-500 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
                />
                <dt className="flex items-start gap-2 text-[14px] leading-[1.4] text-white/55 transition-colors duration-300 group-hover:text-white/85 sm:text-[15px]">
                  <Icon aria-hidden className="mt-px h-[18px] w-[18px] shrink-0 text-[#00f0ff]/70 transition-all duration-500 group-hover:scale-110 group-hover:text-[#00f0ff] group-hover:drop-shadow-[0_0_8px_rgba(0,240,255,0.8)] motion-reduce:transition-none" strokeWidth={1.75} />
                  {metric.label}
                </dt>
                <dd className="transition-transform duration-500 ease-out group-hover:-translate-y-1 motion-reduce:transition-none">
                  <MetricCounter
                    value={metric.value}
                    suffix={metric.suffix}
                    className="block font-barlow text-[48px] font-bold leading-none tracking-[-0.04em] text-white transition-colors duration-300 group-hover:text-[#00f0ff] sm:text-[56px] xl:text-[72px]"
                  />
                </dd>
              </div>
            ))}
          </dl>
        </ScrollReveal>
      </div>
    </section>
  );
}
