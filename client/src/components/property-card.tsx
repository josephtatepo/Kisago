import { Link } from "wouter";
import type { Property } from "@shared/schema";
import { MapPin, Ruler, Tag } from "lucide-react";
import { useTranslation } from "react-i18next";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-EU", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(price);
}

export function PropertyCard({ property }: { property: Property }) {
  const { t } = useTranslation();
  const mainPhoto = property.photos?.[0];

  return (
    <Link href={`/property/${property.id}`} data-testid={`card-property-${property.id}`}>
      <div className="group bg-card rounded-xl overflow-hidden border border-border shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer">
        <div className="aspect-[4/3] overflow-hidden bg-muted relative">
          {mainPhoto ? (
            <img
              src={mainPhoto}
              alt={property.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              {t("propertyCard.noImage")}
            </div>
          )}
          <span className="absolute top-3 left-3 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full" data-testid={`badge-type-${property.id}`}>
            {property.type}
          </span>
        </div>
        <div className="p-4 space-y-2">
          <h3 className="font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors" data-testid={`text-title-${property.id}`}>
            {property.title}
          </h3>
          <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="line-clamp-1" data-testid={`text-location-${property.id}`}>{property.location}</span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-border">
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Ruler className="w-3.5 h-3.5" />
              <span data-testid={`text-size-${property.id}`}>{property.sizeSqm.toLocaleString()} ㎡</span>
            </div>
            <span className="text-lg font-bold text-primary" data-testid={`text-price-${property.id}`}>
              {formatPrice(property.priceEur)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
