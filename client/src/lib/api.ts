import type { Property } from "@shared/schema";

export async function fetchProperties(country?: string, search?: string): Promise<Property[]> {
  const params = new URLSearchParams();
  if (country) params.set("country", country);
  if (search) params.set("search", search);
  const url = `/api/properties${params.toString() ? `?${params}` : ""}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch properties");
  return res.json();
}

export async function fetchLatestProperties(): Promise<Property[]> {
  const res = await fetch("/api/properties/latest");
  if (!res.ok) throw new Error("Failed to fetch latest properties");
  return res.json();
}

export async function fetchProperty(id: number): Promise<Property> {
  const res = await fetch(`/api/properties/${id}`);
  if (!res.ok) throw new Error("Property not found");
  return res.json();
}

export async function fetchSimilarProperties(id: number): Promise<Property[]> {
  const res = await fetch(`/api/properties/${id}/similar`);
  if (!res.ok) throw new Error("Failed to fetch similar properties");
  return res.json();
}

export async function submitInquiry(data: {
  propertyId: number;
  fullName: string;
  email: string;
  message: string;
}) {
  const res = await fetch("/api/inquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to submit inquiry");
  return res.json();
}
