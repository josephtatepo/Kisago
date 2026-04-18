import { useQuery } from "@tanstack/react-query";
import { fetchLatestProperties } from "@/lib/api";
import { PropertyCard } from "@/components/property-card";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Building2,
  FolderOpen,
  Users,
  FileText,
  ListChecks,
  LayoutGrid,
  ArrowRight,
  Smartphone,
  MessageSquare,
  Zap,
  ChevronRight,
} from "lucide-react";

const COUNTRIES = ["Cameroon", "Congo", "Haiti"];

const FEATURES = [
  {
    icon: LayoutGrid,
    title: "Manage your portfolio",
    desc: "Manage your property project's important data such as key contact info and property info.",
  },
  {
    icon: Building2,
    title: "List properties",
    desc: "List your properties for free in our dynamic search engine which lets property seekers find properties near a specific address.",
  },
  {
    icon: FolderOpen,
    title: "Organise files and docs",
    desc: "Store and view your private documents and make some public in your listing. We support images, videos and office files.",
  },
  {
    icon: Users,
    title: "Co-management",
    desc: "Invite family or anyone to your projects. Give them access so they can manage projects depending on their role.",
  },
  {
    icon: FileText,
    title: "Articles",
    desc: "Access helpful resources, articles and step-by-step guides about real estate projects.",
  },
  {
    icon: ListChecks,
    title: "Task Manager",
    desc: "Keep up with tasks and issues related to any property. Create events on a timeline and follow up.",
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

      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-primary/10 py-20 lg:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(var(--primary)/0.08),transparent_50%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-3xl">
            <p className="text-sm font-medium text-primary mb-4 tracking-wide uppercase">List or Manage A Property</p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] mb-6" data-testid="text-hero-title">
              Invest in{" "}
              <span className="bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent">
                Real-Estate
              </span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl mb-8 leading-relaxed" data-testid="text-hero-desc">
              Buy off-market properties, invest in opportunities matching your needs and use Residelly to manage your investment projects.
            </p>

            <div className="flex flex-wrap gap-3">
              {COUNTRIES.map((c) => (
                <Link key={c} href={`/properties?country=${c}`}>
                  <Button variant="outline" size="lg" className="rounded-full gap-2 font-medium" data-testid={`button-country-${c.toLowerCase()}`}>
                    {c}
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24" data-testid="section-latest">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Latest properties</h2>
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
              Get more done with Residelly.
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Packed with features that you need for managing your properties
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="bg-card border border-border rounded-xl p-6 hover:shadow-md transition-shadow relative overflow-hidden"
                data-testid={`card-feature-${f.title.toLowerCase().replace(/\s/g, "-")}`}
              >
                {f.comingSoon && (
                  <span className="absolute top-4 right-4 text-xs font-medium bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                    Coming soon
                  </span>
                )}
                <f.icon className="w-8 h-8 text-primary mb-4" />
                <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24" data-testid="section-files">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-6">
                Store, share and view all your project files.
              </h2>
              <ul className="space-y-4 text-muted-foreground">
                <li className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                  <span>Securely upload property images, invoices, contracts and related multimedia files to your property projects.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                  <span>Enhance your collaboration by sharing links to specific files in your projects such as a video of your property.</span>
                </li>
              </ul>
              <Link href="/properties/new">
                <Button className="mt-8 gap-2" data-testid="button-manage-property">
                  Manage your property <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
            <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl aspect-[4/3] flex items-center justify-center">
              <FolderOpen className="w-24 h-24 text-primary/30" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-muted/50" data-testid="section-who-uses">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1 bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl aspect-[3/4] max-h-[500px] flex items-center justify-center">
              <Smartphone className="w-24 h-24 text-primary/30" />
            </div>
            <div className="order-1 lg:order-2">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4">
                Who uses Residelly & why?
              </h2>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Real estate investors, property managers, small agencies and individuals
              </p>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Residelly offers rentals, for sale and off-market properties to investors looking for opportunities before they enter the wider real estate market.
              </p>
              <p className="text-muted-foreground mb-8 leading-relaxed">
                We offer low property listing fees and tools for those who need to manage their properties as a team.
              </p>
              <Button variant="outline" className="gap-2" data-testid="button-invest">
                Invest in property <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-primary text-primary-foreground" data-testid="section-cta">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-8">Try Residelly today</h2>
          <div className="flex flex-wrap justify-center gap-6 mb-10">
            {[
              { icon: Zap, label: "Quick listing" },
              { icon: MessageSquare, label: "Property chat" },
              { icon: Smartphone, label: "Mobile friendly" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2 text-primary-foreground/80">
                <item.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{item.label}</span>
              </div>
            ))}
          </div>
          <Button
            size="lg"
            variant="secondary"
            className="rounded-full px-8 font-semibold gap-2"
            data-testid="button-cta-create-account"
          >
            Create account <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
}
