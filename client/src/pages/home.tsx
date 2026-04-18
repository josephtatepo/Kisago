import { useQuery } from "@tanstack/react-query";
import { fetchLatestProperties } from "@/lib/api";
import { PropertyCard } from "@/components/property-card";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  FileLock2,
  MapPin,
  ListChecks,
  Stamp,
  Network,
  Building2,
  Smartphone,
  ArrowRight,
  Globe2,
  Heart,
} from "lucide-react";
import heroVilla from "@assets/stock_images/african_home_villa.jpg";
import familyDocs from "@assets/stock_images/family_documents_planning.jpg";
import diasporaPhone from "@assets/generated_images/diaspora_family_phone.png";

const FEATURES = [
  {
    icon: FileLock2,
    title: "Deed Vault",
    desc: "Securely store land titles, deeds, and contracts with controlled family access.",
    comingSoon: true,
  },
  {
    icon: MapPin,
    title: "Family Land Map",
    desc: "See every parcel your family owns back home pinned on one private map.",
    comingSoon: true,
  },
  {
    icon: ListChecks,
    title: "Shared To-Dos with AI Advice",
    desc: "Coordinate tasks with relatives back home, with AI suggestions on how to handle each one.",
    comingSoon: true,
  },
  {
    icon: Stamp,
    title: "Verified Notary Directory",
    desc: "Find vetted notaries in Cameroon, Congo, and Haiti, filterable by city and language.",
    comingSoon: true,
  },
  {
    icon: Network,
    title: "Family Tree Builder",
    desc: "Map out your family with relationships, hometowns, and photos.",
    comingSoon: true,
  },
  {
    icon: Building2,
    title: "Curated Investments",
    desc: "Browse vetted off-market properties and land for sale across Cameroon, Congo, and Haiti.",
    comingSoon: false,
  },
  {
    icon: Smartphone,
    title: "Mobile PWA",
    desc: "Install Residelly on your phone like a native app, with offline-friendly access.",
    comingSoon: true,
  },
];

export default function Home() {
  const { data: properties, isLoading } = useQuery({
    queryKey: ["latestProperties"],
    queryFn: fetchLatestProperties,
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-primary/10 py-20 lg:py-28">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(var(--primary)/0.08),transparent_50%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-sm font-medium text-primary mb-4 tracking-wide uppercase">For the African diaspora</p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] mb-6" data-testid="text-hero-title">
                The home base for your family's{" "}
                <span className="bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent">
                  estates back home
                </span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-xl mb-8 leading-relaxed" data-testid="text-hero-desc">
                Safeguard deeds, see every family-owned plot on one map, coordinate with relatives back home, and find trusted local professionals — from anywhere in the world. Plus a curated marketplace of vetted investments in Cameroon, Congo, and Haiti.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link href="/features">
                  <Button size="lg" className="gap-2 font-medium" data-testid="button-see-whats-coming">
                    See what's coming <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/properties">
                  <Button variant="outline" size="lg" className="gap-2 font-medium" data-testid="button-browse-investments">
                    Browse curated investments <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
            <div className="hidden lg:block relative">
              <div className="absolute -inset-4 bg-gradient-to-br from-primary/20 to-blue-400/20 rounded-3xl blur-2xl" />
              <img
                src={heroVilla}
                alt="A modern home back in Africa"
                className="relative rounded-2xl shadow-2xl object-cover w-full aspect-[4/3]"
                data-testid="img-hero"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24" data-testid="section-latest">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Curated investments</h2>
              <p className="text-muted-foreground mt-2">Vetted off-market opportunities from our marketplace</p>
            </div>
            <Link href="/properties">
              <Button variant="ghost" className="gap-1.5 text-primary" data-testid="link-view-more">
                View more <ArrowRight className="w-4 h-4" />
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

      <section className="py-16 lg:py-24 bg-muted/50" id="feature_grid" data-testid="section-features">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">
              Built for diaspora families
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Everything you need to manage family estates back home — most of it coming soon, with one piece live today.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="bg-card border border-border rounded-xl p-6 hover:shadow-md transition-shadow relative overflow-hidden"
                data-testid={`card-feature-${f.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              >
                <span
                  className={`absolute top-4 right-4 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    f.comingSoon
                      ? "bg-primary/10 text-primary"
                      : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  {f.comingSoon ? "Coming soon" : "Available now"}
                </span>
                <f.icon className="w-8 h-8 text-primary mb-4" />
                <h3 className="font-semibold text-lg mb-2 pr-20">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link href="/features">
              <Button variant="outline" size="lg" className="gap-2" data-testid="button-see-all-features">
                See the full roadmap <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24" data-testid="section-files">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-6">
                Keep every deed, photo, and document safe in one place.
              </h2>
              <ul className="space-y-4 text-muted-foreground">
                <li className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                  <span>A private vault for land titles, contracts, and family records — accessible to relatives you trust, with the roles you choose.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                  <span>Coordinate visits, repairs, and paperwork with relatives back home — and bring in vetted local professionals when you need them.</span>
                </li>
              </ul>
              <Link href="/features">
                <Button className="mt-8 gap-2" data-testid="button-manage-property">
                  See how the family workspace will work <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
            <div className="relative">
              <div className="absolute -inset-3 bg-gradient-to-br from-primary/15 to-blue-400/10 rounded-3xl blur-xl" />
              <img
                src={familyDocs}
                alt="A diaspora family reviewing family documents together"
                className="relative rounded-2xl shadow-lg object-cover w-full aspect-[4/3]"
                data-testid="img-family-docs"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-muted/50" data-testid="section-who-uses">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1 relative">
              <div className="absolute -inset-3 bg-gradient-to-br from-primary/15 to-blue-400/10 rounded-3xl blur-xl" />
              <img
                src={diasporaPhone}
                alt="A diaspora family member managing their estate from her phone"
                className="relative rounded-2xl shadow-lg object-cover w-full aspect-[3/4] max-h-[500px]"
                data-testid="img-diaspora-phone"
              />
            </div>
            <div className="order-1 lg:order-2">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4">
                Who Residelly is for
              </h2>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Diaspora families managing land and homes back in Cameroon, Congo, Haiti — and beyond.
              </p>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Whether you're safeguarding an inherited plot, building from abroad, or coordinating across siblings and cousins, Residelly gives your family a single shared workspace.
              </p>
              <p className="text-muted-foreground mb-8 leading-relaxed">
                And if you're looking for the next investment, our curated marketplace surfaces vetted off-market opportunities before they hit the wider market.
              </p>
              <Link href="/properties">
                <Button variant="outline" className="gap-2" data-testid="button-invest">
                  Explore investments <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-primary text-primary-foreground" data-testid="section-cta">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4">Built for the diaspora.</h2>
          <p className="text-primary-foreground/80 mb-10 max-w-xl mx-auto">Coming soon to your phone.</p>
          <div className="flex flex-wrap justify-center gap-6 mb-10">
            {[
              { icon: Heart, label: "Family-first" },
              { icon: Smartphone, label: "Mobile PWA" },
              { icon: Globe2, label: "Curated investments" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2 text-primary-foreground/80">
                <item.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{item.label}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/signup">
              <Button
                size="lg"
                variant="secondary"
                className="rounded-full px-6 font-semibold gap-2"
                data-testid="button-cta-create-account"
              >
                Create account
              </Button>
            </Link>
            <Link href="/features">
              <Button
                size="lg"
                variant="outline"
                className="rounded-full px-6 font-semibold gap-2 bg-transparent border-primary-foreground/40 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                data-testid="button-cta-features"
              >
                See the roadmap <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
