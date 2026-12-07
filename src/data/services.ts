export type ServiceId =
  | "haircut"
  | "styling"
  | "color"
  | "deep-treatment"
  | "manicure";

export interface ServiceDefinition {
  id: ServiceId;
  featured: boolean;
  numeral?: string;
  image?: string;
}

export const SERVICE_CATALOG: readonly ServiceDefinition[] = [
  {
    id: "haircut",
    featured: true,
    numeral: "I",
    image: "/images/Pink&White/girl-2189247.jpg",
  },
  {
    id: "styling",
    featured: true,
    numeral: "II",
    image: "/images/Pink&White/pink-hair-1450045.jpg",
  },
  {
    id: "color",
    featured: true,
    numeral: "III",
    image: "/images/Pink&White/woman-2593366.jpg",
  },
  {
    id: "deep-treatment",
    featured: false,
  },
  {
    id: "manicure",
    featured: false,
  },
] as const;

export const FEATURED_SERVICES = SERVICE_CATALOG.filter(
  (service): service is ServiceDefinition & { numeral: string; image: string } =>
    service.featured && Boolean(service.numeral) && Boolean(service.image)
);
