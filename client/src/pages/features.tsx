import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useState, useMemo } from "react";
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
  {
    icon: Building2,
    title: "Browse curated investment listings",
    desc: "Explore vetted off-market properties across Cameroon, Congo, and Haiti.",
  },
  {
    icon: Map,
    title: "View any listing on a map",
    desc: "Every property detail page embeds an interactive Google Map pinned to the exact location.",
  },
  {
    icon: PlusCircle,
    title: "List a property with auto-geocoding",
    desc: "Type an address to drop a pin automatically, or click the map to set the location yourself.",
  },
  {
    icon: MessageSquare,
    title: "Send an inquiry to a publisher",
    desc: "Reach out directly about any listing through the built-in inquiry form.",
  },
];

interface ComingSoonFeature {
  key: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}

const COMING_SOON: ComingSoonFeature[] = [
  { key: "family-dashboard", icon: Home, title: "Family Dashboard", desc: "A single home base for your family's estates, documents, and tasks." },
  { key: "deed-vault", icon: FileLock2, title: "Deed Vault", desc: "Securely store land titles, deeds, and contracts with controlled family access." },
  { key: "family-land-map", icon: MapPin, title: "Family Land Map", desc: "See every parcel your family owns back home pinned on one private map." },
  { key: "family-invites-roles", icon: UserPlus, title: "Family Invites & Roles", desc: "Invite relatives and assign roles like owner, contributor, or viewer." },
  { key: "shared-todo-ai", icon: ListChecks, title: "Shared To-Do List with AI Advice", desc: "Coordinate tasks with relatives back home, with AI suggestions on how to handle each one." },
  { key: "verified-notary-directory", icon: Stamp, title: "Verified Notary Directory", desc: "Find vetted notaries in Cameroon, Congo, and Haiti, filterable by city and language." },
  { key: "family-tree-builder", icon: Network, title: "Family Tree Builder", desc: "Map out your family with relationships, hometowns, and photos." },
  { key: "mobile-pwa", icon: Smartphone, title: "Mobile-first PWA install", desc: "Install Residelly on your phone like a native app, with offline-friendly access." },
  { key: "boundary-verification", icon: Compass, title: "Boundary Verification Trips", desc: "Request a verified visit to confirm and document your land's exact boundaries." },
  { key: "encroachment-reporting", icon: ShieldAlert, title: "Encroachment Reporting", desc: "Flag and track suspected encroachments on your family's land." },
  { key: "trusted-contractors", icon: Hammer, title: "Trusted Contractors Directory", desc: "Browse vetted builders, surveyors, and tradespeople by region and specialty." },
  { key: "local-eyes-reps", icon: Eye, title: "Local Eyes-on-the-Ground Reps", desc: "Hire a trusted local rep to check in on your property on your behalf." },
  { key: "lawyer-matching", icon: Scale, title: "Lawyer Matching", desc: "Get matched with diaspora-friendly lawyers for land, inheritance, and contract work." },
  { key: "document-interpreter", icon: Languages, title: "Document Interpreter", desc: "Get plain-language explanations of legal documents in French, English, or Creole." },
  { key: "inheritance-planner", icon: ScrollText, title: "Inheritance & Succession Planner", desc: "Plan how family assets will pass between generations, with documentation built in." },
  { key: "cost-estimator", icon: Calculator, title: "Cost Estimator", desc: "Estimate construction, fencing, or land-prep costs based on local pricing." },
  { key: "farming-as-a-service", icon: Sprout, title: "Farming-as-a-Service", desc: "Put unused family land to work via vetted local farming operators." },
  { key: "project-funding-pool", icon: PiggyBank, title: "Project Funding Pool", desc: "Pool funds across family members to finance shared projects transparently." },
  { key: "business-incubation", icon: Briefcase, title: "Business Incubation", desc: "Turn family land or capital into a business with structured support." },
  { key: "rental-management", icon: KeyRound, title: "Rental Management", desc: "Manage tenants, rent collection, and maintenance for family-owned rentals." },
  { key: "family-timeline", icon: CalendarDays, title: "Family Timeline", desc: "A shared timeline of milestones, decisions, and events across the family." },
  { key: "voting-decisions", icon: Vote, title: "Voting & Decisions Module", desc: "Make collective family decisions with structured proposals and votes." },
  { key: "remittance-tracking", icon: Send, title: "Remittance Tracking", desc: "Track money sent home for projects, school fees, or upkeep — all in one place." },
  { key: "annual-family-report", icon: FileBarChart2, title: "Annual Family Report", desc: "Get a yearly summary of your family's estates, finances, and decisions." },
  { key: "country-legal-guides", icon: BookOpen, title: "Country Legal Guides", desc: "Plain-language guides to land, inheritance, and property law per country." },
  { key: "tax-customs-helper", icon: Receipt, title: "Tax & Customs Helper", desc: "Understand local taxes, fees, and customs duties tied to your assets." },
  { key: "investor-visa-info", icon: Plane, title: "Diaspora Investor Visa Info", desc: "Up-to-date guidance on residency and investor visa options back home." },
  { key: "hometown-board", icon: Megaphone, title: "Hometown Community Board", desc: "A private board for your village or hometown diaspora to coordinate locally." },
  { key: "heritage-stories", icon: BookHeart, title: "Heritage Stories", desc: "Capture and preserve family stories, photos, and oral history." },
  { key: "trip-planner", icon: Luggage, title: "Return-Home Trip Planner", desc: "Plan trips home with a checklist of estates to visit and people to meet." },
];

type ViewMode = "all" | "top10";

export default function Features() {
  const [view, setView] = useState<ViewMode>("all");
  const { counts, isVotedByMe, toggle } = useFeatureVotes();

  const top10 = useMemo(() => {
    return [...COMING_SOON]
      .map((f) => ({ ...f, count: counts[f.key] ?? 0 }))
      .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title))
      .slice(0, 10);
  }, [counts]);

  const featuresToShow =
    view === "top10"
      ? top10
      : COMING_SOON.map((f) => ({ ...f, count: counts[f.key] ?? 0 }));

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <section className="bg-gradient-to-br from-primary/5 via-background to-primary/10 py-16 lg:py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm font-medium text-primary mb-4 tracking-wide uppercase">Features</p>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-5" data-testid="text-features-title">
            Everything Residelly does — and what's coming next
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed" data-testid="text-features-subtitle">
            We're building the home base for diaspora families managing estates back home. Here's what's live today, and what's on the roadmap.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-card border-b border-border" data-testid="section-waitlist-features">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-2xl p-6 sm:p-8">
            <div className="text-center mb-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">
                Early access
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2" data-testid="text-waitlist-title">
                Be first when these features go live
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto">
                Drop your email and we'll let you know the moment the deed vault, family land map, and the rest of the roadmap open up.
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
              Available now
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">What you can do today</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {AVAILABLE_NOW.map((f) => (
              <div
                key={f.title}
                className="bg-card border border-border rounded-xl p-6 hover:shadow-md transition-shadow"
                data-testid={`card-available-${f.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              >
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                    <f.icon className="w-6 h-6 text-emerald-700" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-1">{f.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/properties">
              <Button size="lg" className="gap-2" data-testid="button-browse-investments">
                Browse curated investments <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/properties/new">
              <Button size="lg" variant="outline" className="gap-2" data-testid="button-list-property-features">
                List a property <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-muted/50" data-testid="section-coming-soon">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-3 flex-wrap">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full">
              Coming soon
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {view === "top10" ? "Top 10 most-wanted features" : "On the roadmap — vote for what you want next"}
            </h2>
          </div>
          <p className="text-muted-foreground mb-6 max-w-2xl">
            {view === "top10"
              ? "The ten features the community has voted up the most. Switch back to All to add your vote."
              : "Tap the upvote on any card to tell us which features matter most to your family. You can change your mind any time."}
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
              All features
            </button>
            <button
              onClick={() => setView("top10")}
              className={`px-4 py-1.5 text-sm font-medium rounded-full transition-colors flex items-center gap-1.5 ${
                view === "top10" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid="button-view-top10"
            >
              <Trophy className="w-3.5 h-3.5" /> Top 10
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
                    Coming soon
                  </span>
                  <f.icon className="w-7 h-7 text-primary mb-3" />
                  <h3 className="font-semibold mb-1 pr-24">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed flex-1">{f.desc}</p>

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
                        <span>{voted ? "Upvoted" : "Upvote"}</span>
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
                        <span>{count === 1 ? "vote" : "votes"}</span>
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
