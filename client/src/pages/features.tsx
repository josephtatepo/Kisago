import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useFeatureVotes } from "@/hooks/use-feature-votes";
import { WaitlistForm } from "@/components/waitlist-form";
import {
  ArrowRight,
  Building2,
  Map,
  PlusCircle,
  MessageSquare,
  Home,
  FileLock2,
  MapPin,
  UserPlus,
  ListChecks,
  Stamp,
  Network,
  Smartphone,
  Compass,
  ShieldAlert,
  Hammer,
  Eye,
  Scale,
  Languages,
  ScrollText,
  Calculator,
  Sprout,
  PiggyBank,
  Briefcase,
  KeyRound,
  CalendarDays,
  Vote,
  Send,
  FileBarChart2,
  BookOpen,
  Receipt,
  Plane,
  Megaphone,
  BookHeart,
  Luggage,
  ChevronUp,
  Trophy,
} from "lucide-react";

const AVAILABLE_NOW = [
  { icon: Building2, key: "browse", testId: "browse-curated-investment-listings" },
  { icon: Map, key: "map", testId: "view-any-listing-on-a-map" },
  { icon: PlusCircle, key: "list", testId: "list-a-property-with-auto-geocoding" },
  { icon: MessageSquare, key: "inquiry", testId: "send-an-inquiry-to-a-publisher" },
];

interface ComingSoonFeature {
  key: string;
  icon: React.ComponentType<{ className?: string }>;
}

const COMING_SOON: ComingSoonFeature[] = [
  { key: "family-dashboard", icon: Home },
  { key: "deed-vault", icon: FileLock2 },
  { key: "family-land-map", icon: MapPin },
  { key: "family-invites-roles", icon: UserPlus },
  { key: "shared-todo-ai", icon: ListChecks },
  { key: "verified-notary-directory", icon: Stamp },
  { key: "family-tree-builder", icon: Network },
  { key: "mobile-pwa", icon: Smartphone },
  { key: "boundary-verification", icon: Compass },
  { key: "encroachment-reporting", icon: ShieldAlert },
  { key: "trusted-contractors", icon: Hammer },
  { key: "local-eyes-reps", icon: Eye },
  { key: "lawyer-matching", icon: Scale },
  { key: "document-interpreter", icon: Languages },
  { key: "inheritance-planner", icon: ScrollText },
  { key: "cost-estimator", icon: Calculator },
  { key: "farming-as-a-service", icon: Sprout },
  { key: "project-funding-pool", icon: PiggyBank },
  { key: "business-incubation", icon: Briefcase },
  { key: "rental-management", icon: KeyRound },
  { key: "family-timeline", icon: CalendarDays },
  { key: "voting-decisions", icon: Vote },
  { key: "remittance-tracking", icon: Send },
  { key: "annual-family-report", icon: FileBarChart2 },
  { key: "country-legal-guides", icon: BookOpen },
  { key: "tax-customs-helper", icon: Receipt },
  { key: "investor-visa-info", icon: Plane },
  { key: "hometown-board", icon: Megaphone },
  { key: "heritage-stories", icon: BookHeart },
  { key: "trip-planner", icon: Luggage },
];

type ViewMode = "all" | "top10";

export default function Features() {
  const { t } = useTranslation();
  const [view, setView] = useState<ViewMode>("all");
  const { counts, isVotedByMe, toggle } = useFeatureVotes();

  const top10 = useMemo(() => {
    return [...COMING_SOON]
      .map((f) => ({ ...f, count: counts[f.key] ?? 0 }))
      .sort(
        (a, b) =>
          b.count - a.count ||
          t(`features.soon.${a.key}.title`).localeCompare(t(`features.soon.${b.key}.title`))
      )
      .slice(0, 10);
  }, [counts, t]);

  const featuresToShow =
    view === "top10"
      ? top10
      : COMING_SOON.map((f) => ({ ...f, count: counts[f.key] ?? 0 }));

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <section className="bg-gradient-to-br from-primary/5 via-background to-primary/10 py-16 lg:py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm font-medium text-primary mb-4 tracking-wide uppercase">{t("features.eyebrow")}</p>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-5" data-testid="text-features-title">
            {t("features.title")}
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed" data-testid="text-features-subtitle">
            {t("features.subtitle")}
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-card border-b border-border" data-testid="section-waitlist-features">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-2xl p-6 sm:p-8">
            <div className="text-center mb-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">
                {t("features.earlyAccess")}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2" data-testid="text-waitlist-title">
                {t("features.waitlistTitle")}
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto">
                {t("features.waitlistDesc")}
              </p>
            </div>
            <WaitlistForm testIdSuffix="features" />
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20" data-testid="section-available-now">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-10">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
              {t("features.availableNow")}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{t("features.availableHeading")}</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {AVAILABLE_NOW.map((f) => (
              <div
                key={f.key}
                className="bg-card border border-border rounded-xl p-6 hover:shadow-md transition-shadow"
                data-testid={`card-available-${f.testId}`}
              >
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                    <f.icon className="w-6 h-6 text-emerald-700" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-1">{t(`features.available.${f.key}.title`)}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{t(`features.available.${f.key}.desc`)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/properties">
              <Button size="lg" className="gap-2" data-testid="button-browse-investments">
                {t("features.browseInvestments")} <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/properties/new">
              <Button size="lg" variant="outline" className="gap-2" data-testid="button-list-property-features">
                {t("features.listProperty")} <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-muted/50" data-testid="section-coming-soon">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-3 flex-wrap">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full">
              {t("features.comingSoon")}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {view === "top10" ? t("features.roadmapTitleTop10") : t("features.roadmapTitleAll")}
            </h2>
          </div>
          <p className="text-muted-foreground mb-6 max-w-2xl">
            {view === "top10" ? t("features.roadmapDescTop10") : t("features.roadmapDescAll")}
          </p>

          {/* View toggle */}
          <div className="inline-flex p-1 bg-card border border-border rounded-full mb-8" data-testid="toggle-view">
            <button
              onClick={() => setView("all")}
              className={`px-4 py-1.5 text-sm font-medium rounded-full transition-colors ${
                view === "all" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid="button-view-all"
            >
              {t("features.allFeatures")}
            </button>
            <button
              onClick={() => setView("top10")}
              className={`px-4 py-1.5 text-sm font-medium rounded-full transition-colors flex items-center gap-1.5 ${
                view === "top10" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid="button-view-top10"
            >
              <Trophy className="w-3.5 h-3.5" /> {t("features.top10")}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuresToShow.map((f, idx) => {
              const voted = isVotedByMe(f.key);
              const count = f.count ?? 0;
              return (
                <div
                  key={f.key}
                  className="bg-card border border-border rounded-xl p-5 relative flex flex-col"
                  data-testid={`card-coming-${f.key}`}
                >
                  {view === "top10" && (
                    <span
                      className="absolute -top-2 -left-2 w-8 h-8 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shadow-md"
                      data-testid={`badge-rank-${f.key}`}
                    >
                      #{idx + 1}
                    </span>
                  )}
                  <span className="absolute top-4 right-4 text-[10px] font-semibold uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                    {t("features.comingSoon")}
                  </span>
                  <f.icon className="w-7 h-7 text-primary mb-3" />
                  <h3 className="font-semibold mb-1 pr-24">{t(`features.soon.${f.key}.title`)}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed flex-1">{t(`features.soon.${f.key}.desc`)}</p>

                  <div className="mt-4 pt-4 border-t border-border/50">
                    {view === "all" ? (
                      <button
                        onClick={() => toggle(f.key)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium border transition-colors w-full justify-center ${
                          voted
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-background border-border text-foreground hover:bg-muted"
                        }`}
                        aria-pressed={voted}
                        data-testid={`button-upvote-${f.key}`}
                      >
                        <ChevronUp className="w-4 h-4" />
                        <span>{voted ? t("features.upvoted") : t("features.upvote")}</span>
                        <span
                          className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                            voted ? "bg-primary-foreground/20" : "bg-muted"
                          }`}
                          data-testid={`text-vote-count-${f.key}`}
                        >
                          {count}
                        </span>
                      </button>
                    ) : (
                      <div
                        className="flex items-center gap-2 text-sm font-medium text-muted-foreground"
                        data-testid={`text-readonly-vote-${f.key}`}
                      >
                        <ChevronUp className="w-4 h-4 text-primary" />
                        <span className="font-bold text-foreground">{count}</span>
                        <span>{t("features.vote", { count })}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
