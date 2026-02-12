import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { properties } from "@shared/schema";

async function seed() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool);

  const existing = await db.select().from(properties);
  if (existing.length > 0) {
    console.log("Database already seeded with", existing.length, "properties");
    await pool.end();
    return;
  }

  const sampleProperties = [
    {
      title: "Terrain titré, sec, plat à vendre",
      description: "Nous sommes ravis de vous présenter cette opportunité unique pour vos projets immobiliers à Yaoundé. Il s'agit d'un terrain titré, sec et plat, idéalement situé à seulement 100m de l'axe central dans le quartier carrefour Régie. Le terrain est entièrement clôturé, offrant ainsi sécurité et intimité. D'une superficie de 481m², ce terrain représente un véritable atout pour la réalisation de projets immobiliers tels qu'un immeuble commercial ou une résidence.",
      location: "Yaoundé, Cameroon",
      country: "Cameroon",
      type: "Land",
      sizeSqm: 481,
      priceEur: 152400,
      availableDate: "2023-09-03",
      photos: [
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800",
        "https://images.unsplash.com/photo-1628624747186-a941c476b7ef?w=800",
        "https://images.unsplash.com/photo-1595880500386-4b33c4571539?w=800",
      ],
      features: ["Titled", "Flat terrain", "Fenced", "100m from main road"],
      lat: 3.848,
      lng: 11.502,
      publisherName: "Property Solutions",
    },
    {
      title: "Maison à vendre",
      description: "Belle maison à vendre à Nkoabang, située sur la N10 à Yaoundé. Cette propriété offre un espace de vie confortable avec une superficie de 534m². Idéale pour une famille ou un investissement locatif, elle est située dans un quartier résidentiel calme avec un accès facile aux commodités.",
      location: "Nkoabang, N10, Yaoundé, Cameroon",
      country: "Cameroon",
      type: "House",
      sizeSqm: 534,
      priceEur: 28956,
      availableDate: "2023-09-03",
      photos: [
        "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800",
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800",
      ],
      features: ["Residential area", "Easy access", "Family home"],
      lat: 3.886,
      lng: 11.583,
      publisherName: "Property Solutions",
    },
    {
      title: "Titres mutation direct à vendre",
      description: "Terrain avec titres mutation directe à vendre à Odza, Yaoundé. Surface de 1000m² dans un emplacement stratégique. Les documents de propriété sont en ordre pour une transaction rapide et sécurisée.",
      location: "Odza, Yaoundé, Cameroon",
      country: "Cameroon",
      type: "Land",
      sizeSqm: 1000,
      priceEur: 68580,
      availableDate: "2023-09-04",
      photos: [
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800",
        "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800",
      ],
      features: ["Direct title transfer", "Strategic location", "1000 sqm"],
      lat: 3.822,
      lng: 11.535,
      publisherName: "Property Solutions",
    },
    {
      title: "Très beau lot titré",
      description: "Magnifique terrain titré à Mfou, dans la région du Centre. Ce lot de 500m² est parfait pour un projet de construction résidentielle ou commerciale. Terrain plat et bien situé.",
      location: "Mfou, Centre, Cameroon",
      country: "Cameroon",
      type: "Land",
      sizeSqm: 500,
      priceEur: 36576,
      availableDate: "2023-08-15",
      photos: [
        "https://images.unsplash.com/photo-1628624747186-a941c476b7ef?w=800",
      ],
      features: ["Titled", "Flat", "Well located"],
      lat: 3.768,
      lng: 11.636,
      publisherName: "Property Solutions",
    },
    {
      title: "Opportunité foncière à saisir",
      description: "Grande opportunité foncière à Nkol-Tsit, Soa. Terrain de 3000m² à un prix très attractif. Idéal pour un projet agricole ou un lotissement résidentiel.",
      location: "Nkol-Tsit, Soa, Cameroon",
      country: "Cameroon",
      type: "Land",
      sizeSqm: 3000,
      priceEur: 18288,
      availableDate: "2023-07-20",
      photos: [
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800",
        "https://images.unsplash.com/photo-1595880500386-4b33c4571539?w=800",
      ],
      features: ["Large plot", "Affordable", "Agricultural potential"],
      lat: 3.982,
      lng: 11.591,
      publisherName: "Property Solutions",
    },
    {
      title: "TERRAIN titré et lotis À VENDRE",
      description: "Terrain titré et loti à vendre à Kribi, une destination balnéaire prisée du Cameroun. Surface de 800m², idéal pour un projet touristique ou résidentiel de standing.",
      location: "Kribi, Cameroon",
      country: "Cameroon",
      type: "Land",
      sizeSqm: 800,
      priceEur: 36576,
      availableDate: "2023-08-01",
      photos: [
        "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800",
        "https://images.unsplash.com/photo-1628624747186-a941c476b7ef?w=800",
      ],
      features: ["Titled", "Subdivided", "Coastal area"],
      lat: 2.949,
      lng: 9.908,
      publisherName: "Property Solutions",
    },
    {
      title: "Terrain à vendre",
      description: "Grand terrain de 190 000m² à vendre à Nkol-Tsit, Soa. Cette propriété exceptionnelle offre d'immenses possibilités pour des projets de grande envergure.",
      location: "Nkol-Tsit, Soa, Cameroon",
      country: "Cameroon",
      type: "Land",
      sizeSqm: 190000,
      priceEur: 1303020,
      availableDate: "2023-08-30",
      photos: [
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800",
      ],
      features: ["Massive plot", "Development potential"],
      lat: 3.982,
      lng: 11.591,
      publisherName: "Property Solutions",
    },
    {
      title: "Terrain à vendre Koweït city ODZA",
      description: "Terrain à vendre dans le quartier Koweït city à Odza, Yaoundé. Surface de 464m², bien positionné dans un quartier en pleine expansion.",
      location: "RG6M+87W, Yaoundé, Cameroon",
      country: "Cameroon",
      type: "Land",
      sizeSqm: 464,
      priceEur: 63800,
      availableDate: "2023-06-15",
      photos: [
        "https://images.unsplash.com/photo-1628624747186-a941c476b7ef?w=800",
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800",
      ],
      features: ["Growing neighborhood", "Well positioned"],
      lat: 3.822,
      lng: 11.535,
      publisherName: "Property Solutions",
    },
    {
      title: "Villa moderne à Brazzaville",
      description: "Superbe villa moderne à vendre à Brazzaville, Congo. Construction récente avec finitions de qualité. 4 chambres, 3 salles de bain, salon spacieux, cuisine équipée et jardin.",
      location: "Brazzaville, Congo",
      country: "Congo",
      type: "House",
      sizeSqm: 350,
      priceEur: 185000,
      availableDate: "2024-01-15",
      photos: [
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800",
      ],
      features: ["Modern construction", "4 bedrooms", "Garden", "Equipped kitchen"],
      lat: -4.266,
      lng: 15.283,
      publisherName: "Congo Immobilier",
    },
    {
      title: "Terrain constructible Pointe-Noire",
      description: "Terrain constructible de 600m² à Pointe-Noire, la capitale économique du Congo. Emplacement idéal pour un projet commercial ou résidentiel.",
      location: "Pointe-Noire, Congo",
      country: "Congo",
      type: "Land",
      sizeSqm: 600,
      priceEur: 45000,
      availableDate: "2024-02-01",
      photos: [
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800",
      ],
      features: ["Buildable", "Economic capital", "Strategic location"],
      lat: -4.795,
      lng: 11.866,
      publisherName: "Congo Immobilier",
    },
    {
      title: "Propriété à Pétion-Ville",
      description: "Belle propriété à vendre dans le quartier résidentiel de Pétion-Ville, Haïti. Maison de 280m² avec vue panoramique, 3 chambres et terrasse.",
      location: "Pétion-Ville, Port-au-Prince, Haiti",
      country: "Haiti",
      type: "House",
      sizeSqm: 280,
      priceEur: 120000,
      availableDate: "2024-03-01",
      photos: [
        "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800",
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
      ],
      features: ["Panoramic view", "3 bedrooms", "Terrace", "Residential area"],
      lat: 18.512,
      lng: -72.286,
      publisherName: "Haiti Properties",
    },
    {
      title: "Terrain à Cap-Haïtien",
      description: "Terrain de 750m² à Cap-Haïtien, deuxième ville d'Haïti. Proche des attractions touristiques et des plages. Excellent potentiel de développement.",
      location: "Cap-Haïtien, Haiti",
      country: "Haiti",
      type: "Land",
      sizeSqm: 750,
      priceEur: 55000,
      availableDate: "2024-04-01",
      photos: [
        "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800",
      ],
      features: ["Near beaches", "Tourist area", "Development potential"],
      lat: 19.757,
      lng: -72.204,
      publisherName: "Haiti Properties",
    },
  ];

  await db.insert(properties).values(sampleProperties);
  console.log("Seeded", sampleProperties.length, "properties");
  await pool.end();
}

seed().catch(console.error);
