import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { Building2, Plus, Trash2, Pencil, Mail } from "lucide-react";
import type { Property, Inquiry } from "@shared/schema";

async function fetchMyProperties(): Promise<Property[]> {
  const res = await fetch("/api/my/properties", { credentials: "include" });
  if (!res.ok) throw new Error("Failed to fetch your properties");
  return res.json();
}

async function fetchMyInquiries(): Promise<(Inquiry & { propertyTitle: string })[]> {
  const res = await fetch("/api/my/inquiries", { credentials: "include" });
  if (!res.ok) throw new Error("Failed to fetch inquiries");
  return res.json();
}

async function deleteProperty(id: number) {
  const res = await fetch(`/api/properties/${id}`, { method: "DELETE", credentials: "include" });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Failed to delete");
  }
}

export default function MyProperties() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();

  useEffect(() => {
    if (!authLoading && !user) setLocation("/login");
  }, [authLoading, user, setLocation]);

  const { data: properties, isLoading } = useQuery({
    queryKey: ["my-properties"],
    queryFn: fetchMyProperties,
    enabled: !!user,
  });

  const { data: inquiries } = useQuery({
    queryKey: ["my-inquiries"],
    queryFn: fetchMyInquiries,
    enabled: !!user,
  });

  const delMut = useMutation({
    mutationFn: deleteProperty,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-properties"] });
      qc.invalidateQueries({ queryKey: ["latestProperties"] });
      toast({ title: t("myProperties.toastDeleted") });
    },
    onError: (e: Error) => toast({ title: t("myProperties.toastDeleteError"), description: e.message, variant: "destructive" }),
  });

  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-start justify-between flex-wrap gap-4 mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" data-testid="text-my-properties-title">
                {t("myProperties.title")}
              </h1>
              <p className="text-muted-foreground mt-1">{t("myProperties.subtitle")}</p>
            </div>
            <Link href="/properties/new">
              <Button className="gap-2" data-testid="button-new-listing">
                <Plus className="w-4 h-4" /> {t("myProperties.newListing")}
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, i) => <div key={i} className="bg-muted rounded-xl h-64 animate-pulse" />)}
            </div>
          ) : !properties || properties.length === 0 ? (
            <div className="bg-card border border-dashed border-border rounded-2xl p-12 text-center" data-testid="empty-my-properties">
              <Building2 className="w-12 h-12 text-primary/40 mx-auto mb-4" />
              <h2 className="text-lg font-semibold">{t("myProperties.emptyTitle")}</h2>
              <p className="text-muted-foreground mt-2 mb-6 max-w-md mx-auto">
                {t("myProperties.emptyDesc")}
              </p>
              <Link href="/properties/new">
                <Button className="gap-2" data-testid="button-empty-create">
                  <Plus className="w-4 h-4" /> {t("myProperties.emptyCta")}
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((p) => (
                <div key={p.id} className="bg-card border border-border rounded-xl overflow-hidden flex flex-col" data-testid={`card-my-property-${p.id}`}>
                  <Link href={`/property/${p.id}`}>
                    <div className="aspect-[4/3] bg-muted overflow-hidden">
                      {p.photos?.[0] ? (
                        <img src={p.photos[0]} alt={p.title} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><Building2 className="w-12 h-12 text-muted-foreground/30" /></div>
                      )}
                    </div>
                  </Link>
                  <div className="p-4 flex-1 flex flex-col">
                    <h3 className="font-semibold line-clamp-1">{p.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-1">{p.location}, {p.country}</p>
                    <p className="text-sm font-semibold text-primary mt-1">€{p.priceEur.toLocaleString()}</p>
                    <div className="flex gap-2 mt-4 pt-4 border-t border-border">
                      <Link href={`/properties/${p.id}/edit`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full gap-1.5" data-testid={`button-edit-${p.id}`}>
                          <Pencil className="w-3.5 h-3.5" /> {t("myProperties.edit")}
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => {
                          if (confirm(t("myProperties.deleteConfirm", { title: p.title }))) delMut.mutate(p.id);
                        }}
                        data-testid={`button-delete-${p.id}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {inquiries && inquiries.length > 0 && (
            <section className="mt-16" data-testid="section-inquiries">
              <h2 className="text-xl font-bold tracking-tight mb-4 flex items-center gap-2">
                <Mail className="w-5 h-5 text-primary" /> {t("myProperties.inquiriesHeading", { count: inquiries.length })}
              </h2>
              <div className="space-y-3">
                {inquiries.map((q) => (
                  <div key={q.id} className="bg-card border border-border rounded-xl p-4" data-testid={`inquiry-${q.id}`}>
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <p className="font-semibold">{q.fullName} <span className="text-muted-foreground font-normal">· {q.email}</span></p>
                        <Link href={`/property/${q.propertyId}`} className="text-sm text-primary hover:underline">
                          {t("myProperties.about")} {q.propertyTitle}
                        </Link>
                      </div>
                      <span className="text-xs text-muted-foreground">{new Date(q.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-3 whitespace-pre-wrap">{q.message}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
