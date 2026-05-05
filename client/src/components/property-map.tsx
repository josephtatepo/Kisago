import { useQuery } from "@tanstack/react-query";
import { useJsApiLoader, GoogleMap, Marker, type Libraries } from "@react-google-maps/api";
import { fetchConfig } from "@/lib/api";
import { useMemo } from "react";

const GMAPS_LIBRARIES: Libraries = ["places"];

interface PropertyMapProps {
  lat: number;
  lng: number;
  title?: string;
  height?: number;
}

const containerStyle = (h: number) => ({ width: "100%", height: `${h}px` });

function LoadedMap({ apiKey, lat, lng, title, height }: { apiKey: string } & PropertyMapProps) {
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: apiKey,
    libraries: GMAPS_LIBRARIES,
  });

  const center = useMemo(() => ({ lat, lng }), [lat, lng]);

  if (!isLoaded) {
    return (
      <div
        className="w-full rounded-xl bg-muted animate-pulse"
        style={{ height: height ?? 360 }}
        data-testid="map-loading"
      />
    );
  }

  return (
    <div className="w-full rounded-xl overflow-hidden border border-border" data-testid="map-property">
      <GoogleMap mapContainerStyle={containerStyle(height ?? 360)} center={center} zoom={14}>
        <Marker position={center} title={title} />
      </GoogleMap>
    </div>
  );
}

export function PropertyMap({ lat, lng, title, height = 360 }: PropertyMapProps) {
  const { data: config, isLoading } = useQuery({ queryKey: ["config"], queryFn: fetchConfig });

  if (isLoading) {
    return (
      <div className="w-full rounded-xl bg-muted animate-pulse" style={{ height }} />
    );
  }

  if (!config?.googleMapsApiKey) {
    return (
      <div
        className="w-full rounded-xl bg-muted flex items-center justify-center text-sm text-muted-foreground"
        style={{ height }}
        data-testid="map-unavailable"
      >
        Map preview unavailable — Google Maps key not configured.
      </div>
    );
  }

  return <LoadedMap apiKey={config.googleMapsApiKey} lat={lat} lng={lng} title={title} height={height} />;
}
