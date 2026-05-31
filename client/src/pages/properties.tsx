import { useQuery } from "@tanstack/react-query";
import { fetchProperties } from "@/lib/api";
import { PropertyCard } from "@/components/property-card";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useSearch } from "wouter";

const COUNTRIES = ["Cameroon", "Congo", "Haiti"];

export default function Properties() {
  const { t } = useTranslation();
  const searchString = useSearch();
  const urlParams = new URLSearchParams(searchString);
  const initialCountry = urlParams.get("country") || "";

  const [selectedCountry, setSelectedCountry] = useState(initialCountry);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: properties, isLoading } = useQuery({
    queryKey: ["properties", selectedCountry, searchQuery],
    queryFn: () => fetchProperties(selectedCountry || undefined, searchQuery || undefined),
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <div className="bg-muted/50 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2" data-testid="text-properties-title">{t("properties.title")}</h1>
          <p className="text-muted-foreground mb-6 max-w-2xl">{t("properties.subtitle")}</p>

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={selectedCountry === "" ? "default" : "outline"}
                size="sm"
                className="rounded-full"
                onClick={() => setSelectedCountry("")}
                data-testid="button-filter-all"
              >
                {t("properties.filterAll")}
              </Button>
              {COUNTRIES.map((c) => (
                <Button
                  key={c}
                  variant={selectedCountry === c ? "default" : "outline"}
                  size="sm"
                  className="rounded-full"
                  onClick={() => setSelectedCountry(c)}
                  data-testid={`button-filter-${c.toLowerCase()}`}
                >
                  {c}
                </Button>
              ))}
            </div>

            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder={t("properties.searchPlaceholder")}
                className="pl-9 rounded-full"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search"
              />
              {searchQuery && (
                <button
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setSearchQuery("")}
                  data-testid="button-clear-search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-muted rounded-xl h-80 animate-pulse" />
              ))}
            </div>
          ) : properties && properties.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-muted-foreground text-lg" data-testid="text-no-results">{t("properties.noResults")}</p>
              {(selectedCountry || searchQuery) && (
                <Button
                  variant="link"
                  className="mt-2"
                  onClick={() => { setSelectedCountry(""); setSearchQuery(""); }}
                  data-testid="button-clear-filters"
                >
                  {t("properties.clearFilters")}
                </Button>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
