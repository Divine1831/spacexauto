import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

// ─── Vehicles ──────────────────────────────────────────────
export const vehicles = pgTable("vehicles", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  manufacturer: text("manufacturer").notNull(),
  model: text("model").notNull(),
  year: integer("year").notNull(),
  trim: text("trim"),
  category: text("category").notNull().default("luxury"),
  subcategory: text("subcategory"),
  condition: text("condition").notNull().default("foreign-used"),
  priceUsd: integer("price_usd").notNull(),
  originalPriceUsd: integer("original_price_usd"),
  priceType: text("price_type").notNull().default("fixed"),
  samplePrice: boolean("sample_price").notNull().default(true),
  mileageKm: integer("mileage_km"),
  transmission: text("transmission").default("Automatic"),
  fuelType: text("fuel_type").default("Petrol"),
  bodyType: text("body_type"),
  exteriorColor: text("exterior_color"),
  interiorColor: text("interior_color"),
  seats: integer("seats"),
  doors: integer("doors"),
  vin: text("vin"),
  countryOfOrigin: text("country_of_origin"),
  description: text("description"),
  features: jsonb("features").$type<string[]>().default([]),
  specifications: jsonb("specifications").$type<Record<string, string>>().default({}),
  images: jsonb("images").$type<string[]>().default([]),
  availability: text("availability").notNull().default("in-stock"),
  featured: boolean("featured").notNull().default(false),
  newArrival: boolean("new_arrival").notNull().default(false),
  location: text("location").default("Lagos, Nigeria"),
  dutyCleared: boolean("duty_cleared").notNull().default(true),
  negotiable: boolean("negotiable").notNull().default(false),
  views: integer("views").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type Vehicle = typeof vehicles.$inferSelect;
export type NewVehicle = typeof vehicles.$inferInsert;

// ─── Enquiries ─────────────────────────────────────────────
export const enquiries = pgTable("enquiries", {
  id: serial("id").primaryKey(),
  vehicleId: integer("vehicle_id"),
  vehicleSlug: text("vehicle_slug"),
  vehicleName: text("vehicle_name"),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone").notNull(),
  message: text("message"),
  type: text("type").notNull().default("vehicle-enquiry"),
  status: text("status").notNull().default("new"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Enquiry = typeof enquiries.$inferSelect;

// ─── Viewing requests ──────────────────────────────────────
export const viewingRequests = pgTable("viewing_requests", {
  id: serial("id").primaryKey(),
  vehicleId: integer("vehicle_id"),
  vehicleSlug: text("vehicle_slug"),
  vehicleName: text("vehicle_name"),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone").notNull(),
  date: text("date"),
  time: text("time"),
  location: text("location").default("SPACEX Showroom, Lagos"),
  message: text("message"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type ViewingRequest = typeof viewingRequests.$inferSelect;

// ─── Sell-your-vehicle submissions ─────────────────────────
export const sellSubmissions = pgTable("sell_submissions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone").notNull(),
  manufacturer: text("manufacturer").notNull(),
  model: text("model").notNull(),
  year: integer("year"),
  mileageKm: integer("mileage_km"),
  condition: text("condition"),
  priceExpectationUsd: integer("price_expectation_usd"),
  description: text("description"),
  images: jsonb("images").$type<string[]>().default([]),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type SellSubmission = typeof sellSubmissions.$inferSelect;

// ─── Financing applications ────────────────────────────────
export const financingApplications = pgTable("financing_applications", {
  id: serial("id").primaryKey(),
  vehicleId: integer("vehicle_id"),
  vehicleSlug: text("vehicle_slug"),
  vehicleName: text("vehicle_name"),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone").notNull(),
  vehiclePriceUsd: integer("vehicle_price_usd"),
  depositUsd: integer("deposit_usd"),
  termMonths: integer("term_months"),
  interestRate: integer("interest_rate"),
  monthlyPaymentUsd: integer("monthly_payment_usd"),
  employment: text("employment"),
  message: text("message"),
  plan: text("plan").default("flexible-financing"),
  status: text("status").notNull().default("new"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type FinancingApplication = typeof financingApplications.$inferSelect;

// ─── Customer accounts ─────────────────────────────────────
export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Customer = typeof customers.$inferSelect;
