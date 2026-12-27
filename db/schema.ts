/**
 * SPACEX database types (Supabase/Postgres backed).
 * These camelCase interfaces are the app-level shape used across the
 * website. The snake_case <-> camelCase translation happens in
 * `src/db/mappers.ts`. Table DDL lives in `supabase/schema.sql`.
 */

export interface Vehicle {
  id: number;
  slug: string;
  name: string;
  manufacturer: string;
  model: string;
  year: number;
  trim: string | null;
  category: string;
  subcategory: string | null;
  condition: string;
  priceUsd: number;
  originalPriceUsd: number | null;
  priceType: string;
  samplePrice: boolean;
  mileageKm: number | null;
  transmission: string | null;
  fuelType: string | null;
  bodyType: string | null;
  exteriorColor: string | null;
  interiorColor: string | null;
  seats: number | null;
  doors: number | null;
  vin: string | null;
  countryOfOrigin: string | null;
  description: string | null;
  features: string[] | null;
  specifications: Record<string, string> | null;
  images: string[] | null;
  availability: string;
  featured: boolean;
  newArrival: boolean;
  location: string;
  dutyCleared: boolean;
  negotiable: boolean;
  views: number;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export type NewVehicle = Pick<
  Vehicle,
  "slug" | "name" | "manufacturer" | "model" | "year" | "priceUsd"
> &
  Partial<
    Omit<
      Vehicle,
      | "id"
      | "slug"
      | "name"
      | "manufacturer"
      | "model"
      | "year"
      | "priceUsd"
      | "views"
      | "createdAt"
      | "updatedAt"
    >
  > & {
    id?: number;
    views?: number;
    createdAt?: string | Date;
    updatedAt?: string | Date;
  };

export interface Enquiry {
  id: number;
  vehicleId: number | null;
  vehicleSlug: string | null;
  vehicleName: string | null;
  name: string;
  email: string | null;
  phone: string;
  message: string | null;
  type: string;
  status: string;
  createdAt: string | Date;
}

export interface ViewingRequest {
  id: number;
  vehicleId: number | null;
  vehicleSlug: string | null;
  vehicleName: string | null;
  name: string;
  email: string | null;
  phone: string;
  date: string | null;
  time: string | null;
  location: string | null;
  message: string | null;
  status: string;
  createdAt: string | Date;
}

export interface SellSubmission {
  id: number;
  name: string;
  email: string | null;
  phone: string;
  manufacturer: string;
  model: string;
  year: number | null;
  mileageKm: number | null;
  condition: string | null;
  priceExpectationUsd: number | null;
  description: string | null;
  images: string[] | null;
  status: string;
  createdAt: string | Date;
}

export interface FinancingApplication {
  id: number;
  vehicleId: number | null;
  vehicleSlug: string | null;
  vehicleName: string | null;
  name: string;
  email: string | null;
  phone: string;
  vehiclePriceUsd: number | null;
  depositUsd: number | null;
  termMonths: number | null;
  interestRate: number | null;
  monthlyPaymentUsd: number | null;
  employment: string | null;
  message: string | null;
  plan: string | null;
  status: string;
  createdAt: string | Date;
}

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  passwordHash: string;
  createdAt: string | Date;
}

export interface PublicCustomer {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  createdAt?: string | Date;
}

export const TABLES = {
  vehicles: "vehicles",
  enquiries: "enquiries",
  viewingRequests: "viewing_requests",
  sellSubmissions: "sell_submissions",
  financingApplications: "financing_applications",
  customers: "customers",
} as const;
