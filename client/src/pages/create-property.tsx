import { useState, useMemo, useRef, useCallback, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useJsApiLoader, GoogleMap, Marker, Autocomplete, type Libraries } from "@react-google-maps/api";
import { createProperty, fetchConfig, fetchProperty } from "@/lib/api";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useTranslation } from "react-i18next";
import { MapPin, Building2, Upload, X } from "lucide-react";
import { ObjectUploader } from "@/components/ObjectUploader";

const COUNTRIES = ["Cameroon", "Congo", "Haiti"];
const TYPES = ["House", "Apartment", "Land", "Commercial", "Office"];

const COUNTRY_CENTERS: Record<string, { lat: number; lng: number }> = {
  Cameroon: { lat: 7.3697, lng: 12.3547 },
  Congo: { lat: -0.228, lng: 15.8277 },
  Haiti: { lat: 18.9712, lng: -72.2852 },
};

const COUNTRY_CODES: Record<string, string> = {
  Cameroon: "cm",
  Congo: "cg",
  Haiti: "ht",
};

const GMAPS_LIBRARIES: Libraries = ["places"];

const containerStyle = { width: "100%", height: "400px" };

interface Coords { lat: number; lng: number }

function AddressAutocomplete({
  apiKey,
  country,
  value,
  onChange,
  onSelect,
  onBlur,
}: {
  apiKey: string;
  country: string;
  value: string;
  onChange: (v: string) => void;
  onSelect: (address: string, coords: Coords) => void;
  onBlur: (v: string) => void;
}) {
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: apiKey,
    libraries: GMAPS_LIBRARIES,
  });

  const acRef = useRef<google.maps.places.Autocomplete | null>(null);

  useEffect(() => {
    if (!acRef.current) return;
    const code = COUNTRY_CODES[country];
    acRef.current.setComponentRestrictions(code ? { country: [code] } : null);
  }, [country]);

  const handlePlaceChanged = () => {
    const place = acRef.current?.getPlace();
    if (!place) return;
    const loc = place.geometry?.location;
    if (!loc) return;
    const addr = place.formatted_address || place.name || value;
    onSelect(addr, { lat: loc.lat(), lng: loc.lng() });
  };

  const inputEl = (
    <Input
      id="location"
      required
      placeholder="Start typing an address…"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={(e) => onBlur(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.preventDefault();
      }}
      autoComplete="off"
      data-testid="input-location"
    />
  );

  if (!isLoaded) return inputEl;

  return (
    <Autocomplete
      onLoad={(ac) => {
        acRef.current = ac;
        const code = COUNTRY_CODES[country];
        if (code) ac.setComponentRestrictions({ country: [code] });
        ac.setFields(["formatted_address", "geometry.location", "name"]);
      }}
      onPlaceChanged={handlePlaceChanged}
    >
      {inputEl}
    </Autocomplete>
  );
}

function MapPicker({
  apiKey,
  country,
  coords,
  onPick,
  geocodeRequest,
}: {
  apiKey: string;
  country: string;
  coords: Coords | null;
  onPick: (c: Coords) => void;
  geocodeRequest: { address: string; reqId: number } | null;
}) {
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: apiKey,
    libraries: GMAPS_LIBRARIES,
  });

  const lastReqId = useRef(0);

  useEffect(() => {
    if (!isLoaded || !geocodeRequest || !window.google) return;
    const myReq = geocodeRequest.reqId;
    lastReqId.current = myReq;
    if (!geocodeRequest.address.trim()) return;
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ address: geocodeRequest.address }, (results, status) => {
      if (myReq !== lastReqId.current) return;
      if (status === "OK" && results && results[0]) {
        const loc = results[0].geometry.location;
        onPick({ lat: loc.lat(), lng: loc.lng() });
      }
    });
  }, [isLoaded, geocodeRequest, onPick]);

  const center = useMemo(
    () => coords ?? COUNTRY_CENTERS[country] ?? { lat: 0, lng: 0 },
    [coords, country]
  );

  if (!isLoaded) {
    return <div className="w-full rounded-xl bg-muted animate-pulse" style={{ height: 400 }} />;
  }

  return (
    <div className="w-full rounded-xl overflow-hidden border border-border" data-testid="map-create">
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={coords ? 14 : 5}
        onClick={(e) => {
          if (!e.latLng) return;
          lastReqId.current += 1;
          onPick({ lat: e.latLng.lat(), lng: e.latLng.lng() });
        }}
      >
        {coords && <Marker position={coords} />}
      </GoogleMap>
    </div>
  );
}

interface Props {
  mode?: "create" | "edit";
  propertyId?: string;
}

export default function CreateProperty({ mode = "create", propertyId }: Props) {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const qc = useQueryClient();
  const { user, isLoading: authLoading } = useAuth();
  const geocodeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reqCounter = useRef(0);

  const isEdit = mode === "edit";

  useEffect(() => {
    if (!authLoading && !user) {
      const next = isEdit && propertyId ? `/properties/${propertyId}/edit` : "/properties/new";
      setLocation(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [authLoading, user, setLocation, isEdit, propertyId]);

  const { data: config } = useQuery({ queryKey: ["config"], queryFn: fetchConfig });

  const { data: existing, isLoading: loadingExisting } = useQuery({
    queryKey: ["property", propertyId],
    queryFn: () => fetchProperty(parseInt(propertyId!)),
    enabled: isEdit && !!propertyId,
  });

  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    country: "Cameroon",
    type: "House",
    sizeSqm: "",
    priceEur: "",
    availableDate: "",
    features: "",
    publisherName: "",
  });
  const [coords, setCoords] = useState<Coords | null>(null);
  const [geocodeRequest, setGeocodeRequest] = useState<{ address: string; reqId: number } | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const fileToPathRef = useRef<Map<string, string>>(new Map());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!isEdit || !existing || hydrated) return;
    setForm({
      title: existing.title,
      description: existing.description,
      location: existing.location,
      country: existing.country,
      type: existing.type,
      sizeSqm: String(existing.sizeSqm),
      priceEur: String(existing.priceEur),
      availableDate: existing.availableDate,
      features: (existing.features ?? []).join(", "),
      publisherName: existing.publisherName ?? "",
    });
    setPhotos(existing.photos ?? []);
    if (existing.lat != null && existing.lng != null) setCoords({ lat: existing.lat, lng: existing.lng });
    setHydrated(true);
  }, [isEdit, existing, hydrated]);

  const update = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const queueGeocode = useCallback((address: string) => {
    if (geocodeTimer.current) clearTimeout(geocodeTimer.current);
    geocodeTimer.current = setTimeout(() => {
      reqCounter.current += 1;
      setGeocodeRequest({ address, reqId: reqCounter.current });
    }, 700);
  }, []);

  const handleLocationChange = useCallback(
    (v: string) => {
      setForm((f) => ({ ...f, location: v }));
      queueGeocode(v);
    },
    [queueGeocode]
  );

  const handleLocationBlur = useCallback((v: string) => {
    if (geocodeTimer.current) clearTimeout(geocodeTimer.current);
    if (!v.trim()) return;
    reqCounter.current += 1;
    setGeocodeRequest({ address: v, reqId: reqCounter.current });
  }, []);

  const handleAddressSelect = useCallback((address: string, c: Coords) => {
    if (geocodeTimer.current) clearTimeout(geocodeTimer.current);
    reqCounter.current += 1;
    setGeocodeRequest({ address: "", reqId: reqCounter.current });
    setForm((f) => ({ ...f, location: address }));
    setCoords(c);
  }, []);

  const handlePick = useCallback((c: Coords) => setCoords(c), []);

  const mutation = useMutation({
    mutationFn: async (payload: any) => {
      if (isEdit) {
        const res = await fetch(`/api/properties/${propertyId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || "Failed to update");
        }
        return res.json();
      }
      return createProperty(payload);
    },
    onSuccess: (saved) => {
      qc.invalidateQueries({ queryKey: ["my-properties"] });
      qc.invalidateQueries({ queryKey: ["latestProperties"] });
      qc.invalidateQueries({ queryKey: ["property", propertyId] });
      toast({ title: isEdit ? t("createProperty.toastUpdatedTitle") : t("createProperty.toastCreatedTitle"), description: isEdit ? t("createProperty.toastUpdatedDesc") : t("createProperty.toastCreatedDesc") });
      setLocation(`/property/${saved.id}`);
    },
    onError: (e: Error) => {
      toast({ title: isEdit ? t("createProperty.toastUpdateErrorTitle") : t("createProperty.toastCreateErrorTitle"), description: e.message, variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sizeSqm = parseInt(form.sizeSqm, 10);
    const priceEur = parseInt(form.priceEur, 10);
    if (isNaN(sizeSqm) || isNaN(priceEur)) {
      toast({ title: t("createProperty.invalidNumbersTitle"), description: t("createProperty.invalidNumbersDesc"), variant: "destructive" });
      return;
    }
    mutation.mutate({
      title: form.title,
      description: form.description,
      location: form.location,
      country: form.country,
      type: form.type,
      sizeSqm,
      priceEur,
      availableDate: form.availableDate,
      photos,
      features: form.features.split(",").map((s) => s.trim()).filter(Boolean),
      lat: coords?.lat ?? null,
      lng: coords?.lng ?? null,
      publisherName: form.publisherName || user?.name || "Property Solutions",
    });
  };

  if (authLoading || (isEdit && loadingExisting)) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center"><div className="text-muted-foreground">{t("createProperty.loading")}</div></main>
        <Footer />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2" data-testid="text-create-title">
              <Building2 className="w-7 h-7 text-primary" /> {isEdit ? t("createProperty.editTitle") : t("createProperty.createTitle")}
            </h1>
            <p className="text-muted-foreground mt-2">
              {isEdit ? t("createProperty.editSubtitle") : t("createProperty.createSubtitle")}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-5">
              <div>
                <Label htmlFor="title">{t("createProperty.titleLabel")}</Label>
                <Input id="title" required value={form.title} onChange={(e) => update("title", e.target.value)} data-testid="input-title" />
              </div>

              <div>
                <Label htmlFor="description">{t("createProperty.descriptionLabel")}</Label>
                <Textarea id="description" required rows={4} value={form.description} onChange={(e) => update("description", e.target.value)} data-testid="input-description" />
              </div>

              <div>
                <Label htmlFor="location" className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" /> {t("createProperty.addressLabel")}
                </Label>
                {config?.googleMapsApiKey ? (
                  <AddressAutocomplete
                    apiKey={config.googleMapsApiKey}
                    country={form.country}
                    value={form.location}
                    onChange={handleLocationChange}
                    onSelect={handleAddressSelect}
                    onBlur={handleLocationBlur}
                  />
                ) : (
                  <Input
                    id="location"
                    required
                    placeholder={t("createProperty.addressPlaceholder")}
                    value={form.location}
                    onChange={(e) => update("location", e.target.value)}
                    data-testid="input-location"
                  />
                )}
                <p className="text-xs text-muted-foreground mt-1">
                  {config?.googleMapsApiKey
                    ? t("createProperty.addressHint")
                    : t("createProperty.addressHintNoMaps")}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t("createProperty.countryLabel")}</Label>
                  <Select value={form.country} onValueChange={(v) => update("country", v)}>
                    <SelectTrigger data-testid="select-country"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {COUNTRIES.map((c) => (
                        <SelectItem key={c} value={c} data-testid={`option-country-${c.toLowerCase()}`}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>{t("createProperty.typeLabel")}</Label>
                  <Select value={form.type} onValueChange={(v) => update("type", v)}>
                    <SelectTrigger data-testid="select-type"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {TYPES.map((type) => (
                        <SelectItem key={type} value={type} data-testid={`option-type-${type.toLowerCase()}`}>{t(`createProperty.types.${type.toLowerCase()}`)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="sizeSqm">{t("createProperty.sizeLabel")}</Label>
                  <Input id="sizeSqm" type="number" min="1" required value={form.sizeSqm} onChange={(e) => update("sizeSqm", e.target.value)} data-testid="input-size" />
                </div>
                <div>
                  <Label htmlFor="priceEur">{t("createProperty.priceLabel")}</Label>
                  <Input id="priceEur" type="number" min="1" required value={form.priceEur} onChange={(e) => update("priceEur", e.target.value)} data-testid="input-price" />
                </div>
              </div>

              <div>
                <Label htmlFor="availableDate">{t("createProperty.availableLabel")}</Label>
                <Input id="availableDate" type="date" required value={form.availableDate} onChange={(e) => update("availableDate", e.target.value)} data-testid="input-date" />
              </div>

              <div>
                <Label>{t("createProperty.photosLabel")}</Label>
                <div className="mt-2 space-y-3">
                  {photos.length > 0 && (
                    <div className="grid grid-cols-3 gap-2" data-testid="grid-photos">
                      {photos.map((url, idx) => (
                        <div key={url} className="relative aspect-square rounded-md overflow-hidden border border-border bg-muted group">
                          <img src={url} alt={t("createProperty.photoAlt", { number: idx + 1 })} className="w-full h-full object-cover" data-testid={`img-photo-${idx}`} />
                          <button
                            type="button"
                            onClick={() => setPhotos((p) => p.filter((u) => u !== url))}
                            className="absolute top-1 right-1 bg-black/60 hover:bg-black/80 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            data-testid={`button-remove-photo-${idx}`}
                            aria-label={t("createProperty.removePhoto")}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <ObjectUploader
                    maxNumberOfFiles={10}
                    maxFileSize={10 * 1024 * 1024}
                    buttonClassName="w-full"
                    onGetUploadParameters={async (file) => {
                      const res = await fetch("/api/uploads/request-url", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          name: file.name,
                          size: file.size,
                          contentType: file.type,
                        }),
                      });
                      if (!res.ok) throw new Error(t("createProperty.uploadUrlError"));
                      const { uploadURL, objectPath } = await res.json();
                      fileToPathRef.current.set(file.id, objectPath);
                      const headers: Record<string, string> = {};
                      if (file.type) headers["Content-Type"] = file.type;
                      return {
                        method: "PUT" as const,
                        url: uploadURL as string,
                        headers,
                      };
                    }}
                    onComplete={(result) => {
                      const newPaths: string[] = [];
                      for (const f of result.successful ?? []) {
                        const path = fileToPathRef.current.get(f.id);
                        if (path) {
                          newPaths.push(path);
                          fileToPathRef.current.delete(f.id);
                        }
                      }
                      if (newPaths.length > 0) {
                        setPhotos((prev) => [...prev, ...newPaths]);
                        toast({
                          title: t("createProperty.photosUploaded", { count: newPaths.length }),
                        });
                      }
                      if (result.failed && result.failed.length > 0) {
                        toast({
                          title: t("createProperty.photosUploadFailed"),
                          variant: "destructive",
                        });
                      }
                    }}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {photos.length > 0 ? t("createProperty.addMorePhotos") : t("createProperty.uploadPhotos")}
                  </ObjectUploader>
                  <p className="text-xs text-muted-foreground">
                    {t("createProperty.photosHint")}
                  </p>
                </div>
              </div>

              <div>
                <Label htmlFor="features">{t("createProperty.featuresLabel")}</Label>
                <Input id="features" placeholder={t("createProperty.featuresPlaceholder")} value={form.features} onChange={(e) => update("features", e.target.value)} data-testid="input-features" />
              </div>

              <div>
                <Label htmlFor="publisherName">{t("createProperty.publisherLabel")}</Label>
                <Input id="publisherName" placeholder={user.name} value={form.publisherName} onChange={(e) => update("publisherName", e.target.value)} data-testid="input-publisher" />
                <p className="text-xs text-muted-foreground mt-1">{t("createProperty.publisherHint")}</p>
              </div>
            </div>

            <div className="space-y-4">
              <Label>{t("createProperty.mapLocationLabel")} {coords && <span className="text-xs text-muted-foreground font-normal">— {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}</span>}</Label>
              {!config?.googleMapsApiKey ? (
                <div className="w-full rounded-xl border border-dashed border-border bg-muted flex items-center justify-center p-6 text-sm text-muted-foreground text-center" style={{ height: 400 }} data-testid="map-create-unavailable">
                  {t("createProperty.mapUnavailable")}
                </div>
              ) : (
                <MapPicker
                  apiKey={config.googleMapsApiKey}
                  country={form.country}
                  coords={coords}
                  onPick={handlePick}
                  geocodeRequest={geocodeRequest}
                />
              )}
              <p className="text-xs text-muted-foreground">
                {t("createProperty.mapTip")}
              </p>

              <div className="pt-4 sticky bottom-4">
                <Button type="submit" size="lg" className="w-full" disabled={mutation.isPending} data-testid="button-submit">
                  {mutation.isPending ? (isEdit ? t("createProperty.saving") : t("createProperty.creating")) : (isEdit ? t("createProperty.saveChanges") : t("createProperty.createButton"))}
                </Button>
              </div>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
