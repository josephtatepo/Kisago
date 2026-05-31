import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { fetchLatestProperties } from "@/lib/api";
import { PropertyCard } from "@/components/property-card";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Megaphone,
  LayoutDashboard,
  Users,
  Boxes,
  BarChart3,
  Building2,
  Briefcase,
  Home as HomeIcon,
  Sparkles,
  Globe2,
  ArrowRight,
  Check,
} from "lucide-react";
import heroVilla from "@assets/stock_images/african_home_villa.jpg";
import familyDocs from "@assets/stock_images/family_documents_planning.jpg";
import { WaitlistForm } from "@/components/waitlist-form";

export default function Home() {
  const { t } = useTranslation();
  const { data: properties, isLoading } = useQuery({
    queryKey: ["latestProperties"],
    queryFn: fetchLatestProperties,
  });

  const pillars = [
    {
      icon: Megaphone,
      title: t("home.pillars.marketing.title"),
      points: [
        t("home.pillars.marketing.point1"),
        t("home.pillars.marketing.point2"),
        t("home.pillars.marketing.point3"),
      ],
    },
    {
      icon: LayoutDashboard,
      title: t("home.pillars.operations.title"),
      points: [
        t("home.pillars.operations.point1"),
        t("home.pillars.operations.point2"),
        t("home.pillars.operations.point3"),
      ],
    },
    {
      icon: Users,
      title: t("home.pillars.resident.title"),
      points: [
        t("home.pillars.resident.point1"),
        t("home.pillars.resident.point2"),
        t("home.pillars.resident.point3"),
      ],
    },
  ];

  const zoneServices = [
    t("home.prefab.service1"),
    t("home.prefab.service2"),
    t("home.prefab.service3"),
    t("home.prefab.service4"),
  ];

  const steps = [
    {
      label: t("home.onboarding.week1Label"),
      title: t("home.onboarding.week1Title"),
      desc: t("home.onboarding.week1Desc"),
    },
    {
      label: t("home.onboarding.week2Label"),
      title: t("home.onboarding.week2Title"),
      desc: t("home.onboarding.week2Desc"),
    },
    {
      label: t("home.onboarding.launchLabel"),
      title: t("home.onboarding.launchTitle"),
      desc: t("home.onboarding.launchDesc"),
    },
  ];

  const audience = [
    { icon: Building2, title: t("home.audience.ownersTitle"), desc: t("home.audience.ownersDesc") },
    { icon: Briefcase, title: t("home.audience.managersTitle"), desc: t("home.audience.managersDesc") },
    { icon: HomeIcon, title: t("home.audience.residentsTitle"), desc: t("home.audience.residentsDesc") },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#01EECD]/5 via-background to-[#00F3AC]/10 py-20 lg:py-28">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(1,238,205,0.10),transparent_55%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-[#01EECD]/10 text-teal-700 mb-5">
                <Sparkles className="w-3.5 h-3.5" />
                {t("home.hero.badge")}
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] mb-6" data-testid="text-hero-title">
                {t("home.hero.title1")}
                <br />
                <span className="kisago-gradient-text">{t("home.hero.title2")}</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-xl mb-8 leading-relaxed" data-testid="text-hero-desc">
                {t("home.hero.desc")}
              </p>

              <div className="flex flex-wrap gap-3">
                <Link href="/login">
                  <Button size="lg" className="gap-2 font-medium kisago-gradient text-slate-900 hover:opacity-90 border-0" data-testid="button-book-demo">
                    {t("home.hero.ctaPrimary")} <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/properties">
                  <Button variant="outline" size="lg" className="gap-2 font-medium" data-testid="button-explore-catalog">
                    {t("home.hero.ctaSecondary")} <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
            <div className="hidden lg:block relative">
              <div className="absolute -inset-4 kisago-gradient opacity-20 rounded-3xl blur-2xl" />
              <img
                src={heroVilla}
                alt={t("home.hero.imageAlt")}
                className="relative rounded-2xl shadow-2xl object-cover w-full aspect-[4/3]"
                data-testid="img-hero"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Global Fleet metrics bar */}
      <section className="border-y border-border bg-foreground text-background" data-testid="section-fleet">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center gap-6 sm:gap-10">
          <div className="flex items-baseline gap-3 shrink-0">
            <span className="text-4xl sm:text-5xl font-extrabold kisago-gradient-text" data-testid="text-fleet-stat">
              {t("home.fleet.stat")}
            </span>
            <Globe2 className="w-7 h-7 text-[#01EECD]" />
          </div>
          <div className="text-center sm:text-left">
            <p className="font-semibold">{t("home.fleet.statLabel")}</p>
            <p className="text-sm opacity-60 mt-0.5">{t("home.fleet.desc")}</p>
          </div>
        </div>
      </section>

      {/* Curated investments strip */}
      <section className="py-16 lg:py-24" data-testid="section-latest">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{t("home.curated.title")}</h2>
              <p className="text-muted-foreground mt-2">{t("home.curated.subtitle")}</p>
            </div>
            <Link href="/properties">
              <Button variant="ghost" className="gap-1.5 text-teal-600" data-testid="link-view-more">
                {t("home.curated.viewMore")} <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-muted rounded-xl h-80 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties?.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Three Pillars */}
      <section className="py-16 lg:py-24 bg-muted/50" data-testid="section-pillars">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-[#01EECD]/10 text-teal-700 mb-4">
              {t("home.pillars.badge")}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">{t("home.pillars.title")}</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">{t("home.pillars.subtitle")}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="bg-card border border-border rounded-2xl p-7 hover:shadow-md transition-shadow"
                data-testid={`card-pillar-${pillar.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              >
                <div className="w-12 h-12 rounded-xl kisago-gradient flex items-center justify-center mb-5">
                  <pillar.icon className="w-6 h-6 text-slate-900" />
                </div>
                <h3 className="font-semibold text-lg mb-4">{pillar.title}</h3>
                <ul className="space-y-2.5">
                  {pillar.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pre-Fab Housing */}
      <section className="py-16 lg:py-24" data-testid="section-prefab">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-block text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-[#01EECD]/10 text-teal-700 mb-4">
                {t("home.prefab.badge")}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-6">{t("home.prefab.title")}</h2>
              <ul className="space-y-4 text-muted-foreground">
                {[t("home.prefab.desc1"), t("home.prefab.desc2"), t("home.prefab.desc3")].map((d) => (
                  <li key={d} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full kisago-gradient flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5 text-slate-900" />
                    </span>
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative">
              <div className="absolute -inset-3 kisago-gradient opacity-10 rounded-3xl blur-xl" />
              <div className="relative rounded-2xl border border-border bg-card p-6 shadow-lg">
                <img
                  src={familyDocs}
                  alt={t("home.prefab.imageAlt")}
                  className="rounded-xl object-cover w-full aspect-[16/9] mb-6"
                  data-testid="img-prefab"
                />
                <div className="flex items-center gap-2 mb-1">
                  <Boxes className="w-5 h-5 text-teal-600" />
                  <h3 className="font-semibold text-lg">{t("home.prefab.zoneTitle")}</h3>
                </div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-4">{t("home.prefab.zoneSubtitle")}</p>
                <div className="grid grid-cols-2 gap-3">
                  {zoneServices.map((s) => (
                    <div key={s} className="flex items-start gap-2 text-sm" data-testid={`text-zone-service-${s.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>
                      <Check className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                      <span>{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Onboarding Framework */}
      <section className="py-16 lg:py-24 bg-muted/50" data-testid="section-onboarding">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-[#01EECD]/10 text-teal-700 mb-4">
              {t("home.onboarding.badge")}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">{t("home.onboarding.title")}</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">{t("home.onboarding.subtitle")}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((step, i) => (
              <div key={step.title} className="relative bg-card border border-border rounded-2xl p-7" data-testid={`card-step-${i + 1}`}>
                <div className="w-11 h-11 rounded-full kisago-gradient flex items-center justify-center mb-5 text-slate-900 font-extrabold">
                  {i + 1}
                </div>
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-600 mb-1">{step.label}</p>
                <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Insights+ teaser */}
      <section className="py-16 lg:py-24" data-testid="section-insights">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-2xl border-l-4 bg-card p-8 sm:p-12 shadow-sm" style={{ borderImage: "linear-gradient(120deg,#01EECD,#00F3AC) 1" }}>
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-teal-600" />
              <span className="text-xs font-semibold uppercase tracking-wider text-teal-600">{t("home.insights.badge")}</span>
            </div>
            <p className="text-xl sm:text-2xl font-medium leading-relaxed text-foreground" data-testid="text-insights-quote">
              {t("home.insights.quote")}
            </p>
          </div>
        </div>
      </section>

      {/* Who It's For */}
      <section className="py-16 lg:py-24 bg-muted/50" data-testid="section-audience">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">{t("home.audience.title")}</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">{t("home.audience.subtitle")}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {audience.map((a) => (
              <div
                key={a.title}
                className="bg-card border border-border rounded-2xl p-7 text-center hover:shadow-md transition-shadow"
                data-testid={`card-audience-${a.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              >
                <div className="w-12 h-12 rounded-xl kisago-gradient flex items-center justify-center mx-auto mb-5">
                  <a.icon className="w-6 h-6 text-slate-900" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{a.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{a.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA / Waitlist */}
      <section className="py-16 lg:py-24 kisago-gradient text-slate-900" data-testid="section-cta">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4">{t("home.cta.title")}</h2>
          <p className="text-slate-900/70 mb-8 max-w-xl mx-auto">{t("home.cta.desc")}</p>

          <div className="max-w-lg mx-auto mb-10 text-left">
            <WaitlistForm variant="dark" testIdSuffix="home-cta" />
          </div>

          <div className="flex flex-wrap justify-center gap-6 mb-10">
            {[
              { icon: Sparkles, label: t("home.cta.badge1") },
              { icon: Boxes, label: t("home.cta.badge2") },
              { icon: Globe2, label: t("home.cta.badge3") },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2 text-slate-900/80">
                <item.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{item.label}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/features">
              <Button
                size="lg"
                variant="outline"
                className="rounded-full px-6 font-semibold gap-2 bg-transparent border-slate-900/30 text-slate-900 hover:bg-slate-900/10"
                data-testid="button-cta-features"
              >
                {t("home.cta.roadmap")} <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
