import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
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

const COMING_SOON = [
  { icon: Home, title: "Family Dashboard", desc: "A single home base for your family's estates, documents, and tasks." },
  { icon: FileLock2, title: "Deed Vault", desc: "Securely store land titles, deeds, and contracts with controlled family access." },
  { icon: MapPin, title: "Family Land Map", desc: "See every parcel your family owns back home pinned on one private map." },
  { icon: UserPlus, title: "Family Invites & Roles", desc: "Invite relatives and assign roles like owner, contributor, or viewer." },
  { icon: ListChecks, title: "Shared To-Do List with AI Advice", desc: "Coordinate tasks with relatives back home, with AI suggestions on how to handle each one." },
  { icon: Stamp, title: "Verified Notary Directory", desc: "Find vetted notaries in Cameroon, Congo, and Haiti, filterable by city and language." },
  { icon: Network, title: "Family Tree Builder", desc: "Map out your family with relationships, hometowns, and photos." },
  { icon: Smartphone, title: "Mobile-first PWA install", desc: "Install Residelly on your phone like a native app, with offline-friendly access." },
  { icon: Compass, title: "Boundary Verification Trips", desc: "Request a verified visit to confirm and document your land's exact boundaries." },
  { icon: ShieldAlert, title: "Encroachment Reporting", desc: "Flag and track suspected encroachments on your family's land." },
  { icon: Hammer, title: "Trusted Contractors Directory", desc: "Browse vetted builders, surveyors, and tradespeople by region and specialty." },
  { icon: Eye, title: "Local Eyes-on-the-Ground Reps", desc: "Hire a trusted local rep to check in on your property on your behalf." },
  { icon: Scale, title: "Lawyer Matching", desc: "Get matched with diaspora-friendly lawyers for land, inheritance, and contract work." },
  { icon: Languages, title: "Document Interpreter", desc: "Get plain-language explanations of legal documents in French, English, or Creole." },
  { icon: ScrollText, title: "Inheritance & Succession Planner", desc: "Plan how family assets will pass between generations, with documentation built in." },
  { icon: Calculator, title: "Cost Estimator", desc: "Estimate construction, fencing, or land-prep costs based on local pricing." },
  { icon: Sprout, title: "Farming-as-a-Service", desc: "Put unused family land to work via vetted local farming operators." },
  { icon: PiggyBank, title: "Project Funding Pool", desc: "Pool funds across family members to finance shared projects transparently." },
  { icon: Briefcase, title: "Business Incubation", desc: "Turn family land or capital into a business with structured support." },
  { icon: KeyRound, title: "Rental Management", desc: "Manage tenants, rent collection, and maintenance for family-owned rentals." },
  { icon: CalendarDays, title: "Family Timeline", desc: "A shared timeline of milestones, decisions, and events across the family." },
  { icon: Vote, title: "Voting & Decisions Module", desc: "Make collective family decisions with structured proposals and votes." },
  { icon: Send, title: "Remittance Tracking", desc: "Track money sent home for projects, school fees, or upkeep — all in one place." },
  { icon: FileBarChart2, title: "Annual Family Report", desc: "Get a yearly summary of your family's estates, finances, and decisions." },
  { icon: BookOpen, title: "Country Legal Guides", desc: "Plain-language guides to land, inheritance, and property law per country." },
  { icon: Receipt, title: "Tax & Customs Helper", desc: "Understand local taxes, fees, and customs duties tied to your assets." },
  { icon: Plane, title: "Diaspora Investor Visa Info", desc: "Up-to-date guidance on residency and investor visa options back home." },
  { icon: Megaphone, title: "Hometown Community Board", desc: "A private board for your village or hometown diaspora to coordinate locally." },
  { icon: BookHeart, title: "Heritage Stories", desc: "Capture and preserve family stories, photos, and oral history." },
  { icon: Luggage, title: "Return-Home Trip Planner", desc: "Plan trips home with a checklist of estates to visit and people to meet." },
];

export default function Features() {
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
          <div className="flex items-center gap-3 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full">
              Coming soon
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">On the roadmap</h2>
          </div>
          <p className="text-muted-foreground mb-10 max-w-2xl">
            These features are in design and development. Want to be first in line? We'll open early access soon.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {COMING_SOON.map((f) => (
              <div
                key={f.title}
                className="bg-card border border-border rounded-xl p-5 relative"
                data-testid={`card-coming-${f.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              >
                <span className="absolute top-4 right-4 text-[10px] font-semibold uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                  Coming soon
                </span>
                <f.icon className="w-7 h-7 text-primary mb-3" />
                <h3 className="font-semibold mb-1 pr-24">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
