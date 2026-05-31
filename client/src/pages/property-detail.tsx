import { useQuery, useMutation } from "@tanstack/react-query";
import { fetchProperty, fetchSimilarProperties, submitInquiry } from "@/lib/api";
import { PropertyCard } from "@/components/property-card";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Ruler, Calendar, ChevronLeft, ChevronRight, Send, Tag } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PropertyMap } from "@/components/property-map";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-EU", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(price);
}

function formatDate(dateStr: string, locale: string) {
  return new Date(dateStr).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export default function PropertyDetail({ id }: { id: string }) {
  const propertyId = parseInt(id);
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const [currentPhoto, setCurrentPhoto] = useState(0);
  const [formData, setFormData] = useState({ fullName: "", email: "", message: "" });

  const { data: property, isLoading } = useQuery({
    queryKey: ["property", propertyId],
    queryFn: () => fetchProperty(propertyId),
    enabled: !isNaN(propertyId),
  });

  const { data: similar } = useQuery({
    queryKey: ["similarProperties", propertyId],
    queryFn: () => fetchSimilarProperties(propertyId),
    enabled: !isNaN(propertyId),
  });

  const inquiryMutation = useMutation({
    mutationFn: submitInquiry,
    onSuccess: () => {
      toast({ title: t("propertyDetail.toastSentTitle"), description: t("propertyDetail.toastSentDesc") });
      setFormData({ fullName: "", email: "", message: "" });
    },
    onError: () => {
      toast({ title: t("propertyDetail.toastErrorTitle"), description: t("propertyDetail.toastErrorDesc"), variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground text-lg" data-testid="text-not-found">{t("propertyDetail.notFound")}</p>
        </div>
      </div>
    );
  }

  const photos = property.photos || [];
  const features = property.features || [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    inquiryMutation.mutate({
      propertyId: property.id,
      ...formData,
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2" data-testid="text-property-title">
              {property.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                <span data-testid="text-property-location">{property.location}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                <span data-testid="text-property-date">{t("propertyDetail.availableFrom", { date: formatDate(property.availableDate, i18n.language) })}</span>
              </span>
            </div>
            <p className="text-3xl font-bold text-primary mt-3" data-testid="text-property-price">
              {formatPrice(property.priceEur)}
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              {photos.length > 0 && (
                <div className="relative rounded-xl overflow-hidden bg-muted aspect-[16/10]" data-testid="gallery">
                  <img
                    src={photos[currentPhoto]}
                    alt={`${property.title} - Photo ${currentPhoto + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {photos.length > 1 && (
                    <>
                      <button
                        className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-2 transition-colors"
                        onClick={() => setCurrentPhoto((c) => (c === 0 ? photos.length - 1 : c - 1))}
                        data-testid="button-photo-prev"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-2 transition-colors"
                        onClick={() => setCurrentPhoto((c) => (c === photos.length - 1 ? 0 : c + 1))}
                        data-testid="button-photo-next"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                        {photos.map((_, i) => (
                          <button
                            key={i}
                            className={`w-2 h-2 rounded-full transition-colors ${
                              i === currentPhoto ? "bg-white" : "bg-white/40"
                            }`}
                            onClick={() => setCurrentPhoto(i)}
                            data-testid={`button-photo-dot-${i}`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {photos.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {photos.map((photo, i) => (
                    <button
                      key={i}
                      className={`shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                        i === currentPhoto ? "border-primary" : "border-transparent"
                      }`}
                      onClick={() => setCurrentPhoto(i)}
                      data-testid={`button-thumbnail-${i}`}
                    >
                      <img src={photo} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="flex gap-6 p-4 bg-muted/50 rounded-xl">
                <div className="flex items-center gap-2">
                  <Ruler className="w-5 h-5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">{t("propertyDetail.size")}</p>
                    <p className="font-semibold" data-testid="text-property-size">{property.sizeSqm.toLocaleString()} ㎡</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Tag className="w-5 h-5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">{t("propertyDetail.type")}</p>
                    <p className="font-semibold" data-testid="text-property-type">{property.type}</p>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-xl font-bold mb-4">{t("propertyDetail.descriptionHeading")}</h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line" data-testid="text-property-description">
                  {property.description}
                </p>
              </div>

              {features.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold mb-4">{t("propertyDetail.featuresHeading")}</h2>
                  <div className="flex flex-wrap gap-2">
                    {features.map((f, i) => (
                      <span
                        key={i}
                        className="bg-primary/10 text-primary text-sm font-medium px-3 py-1.5 rounded-full"
                        data-testid={`badge-feature-${i}`}
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {property.lat != null && property.lng != null && (
                <div>
                  <h2 className="text-xl font-bold mb-4">{t("propertyDetail.locationHeading")}</h2>
                  <PropertyMap lat={property.lat} lng={property.lng} title={property.title} />
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="bg-card border border-border rounded-xl p-6 sticky top-24" data-testid="form-contact">
                <h3 className="font-bold text-lg mb-1">{t("propertyDetail.contactsHeading")}</h3>
                <p className="text-sm text-muted-foreground mb-5">{property.publisherName}</p>

                <p className="text-sm font-medium mb-4">{t("propertyDetail.contactPublisher")}</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="fullName">{t("propertyDetail.fullNameLabel")}</Label>
                    <Input
                      id="fullName"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      data-testid="input-fullname"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">{t("propertyDetail.emailLabel")}</Label>
                    <Input
                      id="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      data-testid="input-email"
                    />
                  </div>
                  <div>
                    <Label htmlFor="message">{t("propertyDetail.messageLabel")}</Label>
                    <Textarea
                      id="message"
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      data-testid="input-message"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full gap-2"
                    disabled={inquiryMutation.isPending}
                    data-testid="button-send-inquiry"
                  >
                    <Send className="w-4 h-4" />
                    {inquiryMutation.isPending ? t("propertyDetail.sending") : t("propertyDetail.sendTo", { name: property.publisherName })}
                  </Button>
                </form>
              </div>
            </div>
          </div>

          {similar && similar.length > 0 && (
            <section className="mt-16">
              <h2 className="text-2xl font-bold tracking-tight mb-6">{t("propertyDetail.similarHeading")}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {similar.map((p) => (
                  <PropertyCard key={p.id} property={p} />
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
