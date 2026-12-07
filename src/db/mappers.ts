import type {
  Vehicle,
  NewVehicle,
  Enquiry,
  ViewingRequest,
  SellSubmission,
  FinancingApplication,
  Customer,
  PublicCustomer,
} from "./schema";

/* ── primitives ──────────────────────────────────────────── */
const num = (v: unknown): number | null =>
  v === null || v === undefined || v === "" ? null : Number(v);

const str = (v: unknown): string | null =>
  v === null || v === undefined ? null : String(v);

const bool = (v: unknown, d = false): boolean =>
  v === null || v === undefined ? d : Boolean(v);

const strArr = (v: unknown): string[] | null =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : null;

const strMap = (v: unknown): Record<string, string> | null => {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const out: Record<string, string> = {};
  for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
    if (val !== null && val !== undefined) out[k] = String(val);
  }
  return out;
};

/** Map a camelCase input object to snake_case columns (skips undefined). */
function toRow(
  input: Record<string, unknown>,
  cols: Record<string, string>
): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  for (const [camel, snake] of Object.entries(cols)) {
    if (input[camel] !== undefined) row[snake] = input[camel];
  }
  return row;
}

/* ── vehicles ────────────────────────────────────────────── */
const VEHICLE_COLS: Record<string, string> = {
  slug: "slug",
  name: "name",
  manufacturer: "manufacturer",
  model: "model",
  year: "year",
  trim: "trim",
  category: "category",
  subcategory: "subcategory",
  condition: "condition",
  priceUsd: "price_usd",
  originalPriceUsd: "original_price_usd",
  priceType: "price_type",
  samplePrice: "sample_price",
  mileageKm: "mileage_km",
  transmission: "transmission",
  fuelType: "fuel_type",
  bodyType: "body_type",
  exteriorColor: "exterior_color",
  interiorColor: "interior_color",
  seats: "seats",
  doors: "doors",
  vin: "vin",
  countryOfOrigin: "country_of_origin",
  description: "description",
  features: "features",
  specifications: "specifications",
  images: "images",
  availability: "availability",
  featured: "featured",
  newArrival: "new_arrival",
  location: "location",
  dutyCleared: "duty_cleared",
  negotiable: "negotiable",
  views: "views",
};

export function toVehicle(row: Record<string, unknown>): Vehicle {
  return {
    id: Number(row.id),
    slug: String(row.slug ?? ""),
    name: String(row.name ?? ""),
    manufacturer: String(row.manufacturer ?? ""),
    model: String(row.model ?? ""),
    year: Number(row.year ?? new Date().getFullYear()),
    trim: str(row.trim),
    category: String(row.category ?? "luxury"),
    subcategory: str(row.subcategory),
    condition: String(row.condition ?? "foreign-used"),
    priceUsd: Number(row.price_usd ?? 0),
    originalPriceUsd: num(row.original_price_usd),
    priceType: String(row.price_type ?? "fixed"),
    samplePrice: bool(row.sample_price, true),
    mileageKm: num(row.mileage_km),
    transmission: str(row.transmission),
    fuelType: str(row.fuel_type),
    bodyType: str(row.body_type),
    exteriorColor: str(row.exterior_color),
    interiorColor: str(row.interior_color),
    seats: num(row.seats),
    doors: num(row.doors),
    vin: str(row.vin),
    countryOfOrigin: str(row.country_of_origin),
    description: str(row.description),
    features: strArr(row.features),
    specifications: strMap(row.specifications),
    images: strArr(row.images),
    availability: String(row.availability ?? "in-stock"),
    featured: bool(row.featured),
    newArrival: bool(row.new_arrival),
    location: String(row.location ?? "Lagos, Nigeria"),
    dutyCleared: bool(row.duty_cleared, true),
    negotiable: bool(row.negotiable),
    views: Number(row.views ?? 0),
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

export function vehicleToRow(v: Partial<NewVehicle> & Record<string, unknown>): Record<string, unknown> {
  return toRow(v as Record<string, unknown>, VEHICLE_COLS);
}

/* ── enquiries ───────────────────────────────────────────── */
const ENQUIRY_COLS: Record<string, string> = {
  vehicleId: "vehicle_id",
  vehicleSlug: "vehicle_slug",
  vehicleName: "vehicle_name",
  name: "name",
  email: "email",
  phone: "phone",
  message: "message",
  type: "type",
  status: "status",
};

export function toEnquiry(row: Record<string, unknown>): Enquiry {
  return {
    id: Number(row.id),
    vehicleId: num(row.vehicle_id),
    vehicleSlug: str(row.vehicle_slug),
    vehicleName: str(row.vehicle_name),
    name: String(row.name ?? ""),
    email: str(row.email),
    phone: String(row.phone ?? ""),
    message: str(row.message),
    type: String(row.type ?? "vehicle-enquiry"),
    status: String(row.status ?? "new"),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export function enquiryToRow(v: Record<string, unknown>): Record<string, unknown> {
  return toRow(v, ENQUIRY_COLS);
}

/* ── viewing requests ────────────────────────────────────── */
const VIEWING_COLS: Record<string, string> = {
  ...ENQUIRY_COLS,
  date: "date",
  time: "time",
  location: "location",
};

export function toViewingRequest(row: Record<string, unknown>): ViewingRequest {
  return {
    ...toEnquiry(row),
    date: str(row.date),
    time: str(row.time),
    location: str(row.location),
  };
}

export function viewingToRow(v: Record<string, unknown>): Record<string, unknown> {
  return toRow(v, VIEWING_COLS);
}

/* ── sell submissions ────────────────────────────────────── */
const SELL_COLS: Record<string, string> = {
  name: "name",
  email: "email",
  phone: "phone",
  manufacturer: "manufacturer",
  model: "model",
  year: "year",
  mileageKm: "mileage_km",
  condition: "condition",
  priceExpectationUsd: "price_expectation_usd",
  description: "description",
  images: "images",
  status: "status",
};

export function toSellSubmission(row: Record<string, unknown>): SellSubmission {
  return {
    id: Number(row.id),
    name: String(row.name ?? ""),
    email: str(row.email),
    phone: String(row.phone ?? ""),
    manufacturer: String(row.manufacturer ?? ""),
    model: String(row.model ?? ""),
    year: num(row.year),
    mileageKm: num(row.mileage_km),
    condition: str(row.condition),
    priceExpectationUsd: num(row.price_expectation_usd),
    description: str(row.description),
    images: strArr(row.images),
    status: String(row.status ?? "pending"),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export function sellToRow(v: Record<string, unknown>): Record<string, unknown> {
  return toRow(v, SELL_COLS);
}

/* ── financing applications ──────────────────────────────── */
const FINANCING_COLS: Record<string, string> = {
  vehicleId: "vehicle_id",
  vehicleSlug: "vehicle_slug",
  vehicleName: "vehicle_name",
  name: "name",
  email: "email",
  phone: "phone",
  vehiclePriceUsd: "vehicle_price_usd",
  depositUsd: "deposit_usd",
  termMonths: "term_months",
  interestRate: "interest_rate",
  monthlyPaymentUsd: "monthly_payment_usd",
  employment: "employment",
  message: "message",
  plan: "plan",
  status: "status",
};

export function toFinancingApplication(row: Record<string, unknown>): FinancingApplication {
  return {
    id: Number(row.id),
    vehicleId: num(row.vehicle_id),
    vehicleSlug: str(row.vehicle_slug),
    vehicleName: str(row.vehicle_name),
    name: String(row.name ?? ""),
    email: str(row.email),
    phone: String(row.phone ?? ""),
    vehiclePriceUsd: num(row.vehicle_price_usd),
    depositUsd: num(row.deposit_usd),
    termMonths: num(row.term_months),
    interestRate: num(row.interest_rate),
    monthlyPaymentUsd: num(row.monthly_payment_usd),
    employment: str(row.employment),
    message: str(row.message),
    plan: str(row.plan),
    status: String(row.status ?? "new"),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export function financingToRow(v: Record<string, unknown>): Record<string, unknown> {
  return toRow(v, FINANCING_COLS);
}

/* ── customers ───────────────────────────────────────────── */
const CUSTOMER_COLS: Record<string, string> = {
  name: "name",
  email: "email",
  phone: "phone",
  passwordHash: "password_hash",
};

export function toCustomer(row: Record<string, unknown>): Customer {
  return {
    id: Number(row.id),
    name: String(row.name ?? ""),
    email: String(row.email ?? ""),
    phone: str(row.phone),
    passwordHash: String(row.password_hash ?? ""),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export function toPublicCustomer(row: Record<string, unknown>): PublicCustomer {
  return {
    id: Number(row.id),
    name: String(row.name ?? ""),
    email: String(row.email ?? ""),
    phone: str(row.phone),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export function customerToRow(v: Record<string, unknown>): Record<string, unknown> {
  return toRow(v, CUSTOMER_COLS);
}
