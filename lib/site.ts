export const SITE = {
  name: "SPACEX",
  domain: "https://spacexauto.ng",
  tagline: "DRIVE BEYOND LIMITS.",
  heroTitle: "THE FUTURE OF MOBILITY.",
  heroSubtitle:
    "Discover exceptional vehicles from the world's leading automotive manufacturers.",
  email: "godwinthankgod683@gmail.com",
  phone: "07066202954",
  phoneIntl: "+234 706 620 2954",
  whatsapp: "2347066202954",
  address: "SPACEX Auto Showroom, Victoria Island, Lagos, Nigeria",
  hours: "Mon – Sat · 9:00am – 6:00pm",
};

export const WHATSAPP_LINK = (message: string) =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`;

export const WHATSAPP_DIRECT = `https://wa.me/${SITE.whatsapp}`;
export const TEL_LINK = "tel:+2347066202954";
export const MAILTO_LINK = `mailto:${SITE.email}`;

export type CategoryKey =
  | "luxury" | "suv" | "sports" | "supercar" | "electric" | "motorcycle"
  | "pickup" | "truck" | "cyber" | "heavy" | "van" | "bus" | "classic";

export const CATEGORIES: { key: CategoryKey; label: string; tagline: string; href: string }[] = [
  { key: "luxury", label: "Luxury Cars", tagline: "Mercedes-Benz · BMW · Audi · Lexus · Rolls-Royce", href: "/cars" },
  { key: "suv", label: "SUVs", tagline: "Range Rover · G-Class · Land Cruiser · X5 · Cayenne", href: "/suvs" },
  { key: "sports", label: "Sports Cars", tagline: "911 · Mustang · Corvette · Supra · M4", href: "/sports-cars" },
  { key: "supercar", label: "Supercars", tagline: "Ferrari · Lamborghini · McLaren · Aston Martin", href: "/supercars" },
  { key: "electric", label: "Electric Vehicles", tagline: "Tesla · Taycan · EQS · e-tron & more", href: "/electric" },
  { key: "motorcycle", label: "Motorcycles", tagline: "Sport · Touring · Adventure · Electric", href: "/motorcycles" },
  { key: "pickup", label: "Pickup Trucks", tagline: "Raptor · Hilux · RAM · Sierra · Ranger", href: "/pickups" },
  { key: "truck", label: "Trucks & Utility", tagline: "Heavy-duty · Luxury pickups · Off-road", href: "/trucks" },
  { key: "cyber", label: "Cyber Trucks", tagline: "Electric pickups built for the future", href: "/cyber-trucks" },
  { key: "heavy", label: "Commercial Trucks", tagline: "Freightliner · Volvo · Scania · MAN", href: "/heavy-trucks" },
  { key: "van", label: "Vans", tagline: "Sprinter · Transit · HiAce · Transporter", href: "/vans" },
  { key: "bus", label: "Buses & Coaches", tagline: "Tourismo · Intercity coaches", href: "/buses" },
  { key: "classic", label: "Classic Cars", tagline: "Collector cars & vintage icons", href: "/classics" },
];

export const categoryLabel = (key: string): string =>
  CATEGORIES.find((c) => c.key === key)?.label ?? key;

export const MANUFACTURERS = [
  "Mercedes-Benz",
  "BMW",
  "Porsche",
  "Audi",
  "Lexus",
  "Range Rover",
  "Rolls-Royce",
  "Bentley",
  "Tesla",
  "Rivian",
  "Lucid",
  "BYD",
  "Polestar",
  "Toyota",
  "Ford",
  "Ferrari",
  "Lamborghini",
  "McLaren",
  "Aston Martin",
  "Genesis",
  "Hyundai",
  "Kia",
  "Honda",
  "Nissan",
  "Chevrolet",
  "GMC",
  "RAM",
  "Volvo",
  "Volkswagen",
  "Jeep",
  "Mazda",
  "Ducati",
  "Kawasaki",
  "BMW Motorrad",
  "Yamaha",
  "Harley-Davidson",
  "Triumph",
  "KTM",
  "Suzuki",
  "Zero",
  "Freightliner",
  "Volvo Trucks",
  "Scania",
  "MAN",
  "Isuzu",
] as const;

export const CONDITIONS = [
  { key: "new", label: "Brand New" },
  { key: "certified", label: "Certified" },
  { key: "foreign-used", label: "Foreign Used" },
  { key: "used", label: "Locally Used" },
] as const;

export const conditionLabel = (key: string): string =>
  CONDITIONS.find((c) => c.key === key)?.label ?? key;

export const AVAILABILITY = [
  { key: "in-stock", label: "In Stock" },
  { key: "reserved", label: "Reserved" },
  { key: "coming-soon", label: "Coming Soon" },
  { key: "sold", label: "Sold" },
] as const;

export const availabilityLabel = (key: string): string =>
  AVAILABILITY.find((a) => a.key === key)?.label ?? key;

export const PRICE_TYPES = [
  { key: "fixed", label: "Fixed price" },
  { key: "starting-from", label: "Starting from" },
  { key: "quote", label: "Request a quote" },
] as const;

export const priceTypeLabel = (key: string): string =>
  PRICE_TYPES.find((p) => p.key === key)?.label ?? key;

export const TRANSMISSIONS = ["Automatic", "Manual", "Single-Speed", "PDK Automatic", "S tronic Automatic", "CVT", "Automated Manual", "Direct Drive"] as const;

export const BODY_STYLES = ["Sedan", "SUV", "Coupe", "Convertible", "Hatchback", "Wagon", "Pickup", "Van", "Coach", "Tractor Unit", "Superbike", "Adventure", "Sport Touring", "Fastback", "Roadster"] as const;

/** Desktop centre navigation (dropdowns included). */
export const DESKTOP_NAV: {
  label: string;
  href: string;
  children?: { label: string; href: string; desc?: string }[];
}[] = [
  { label: "Home", href: "/" },
  { label: "Explore Vehicles", href: "/showroom" },
  { label: "Tesla Experience", href: "/tesla" },
  {
    label: "Categories",
    href: "/showroom",
    children: CATEGORIES.map((c) => ({ label: c.label, href: c.href, desc: c.tagline })),
  },
  { label: "Compare", href: "/compare" },
  { label: "Estates", href: "/estates" },
  { label: "Invest", href: "/invest" },
  { label: "SPACEX AI", href: "/ai" },
  { label: "Financing", href: "/financing" },
  { label: "Ownership Plans", href: "/ownership" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

/** Full-screen hamburger menu. */
export const FULL_MENU = [
  { label: "Home", href: "/" },
  { label: "All Vehicles", href: "/showroom" },
  { label: "Tesla Experience", href: "/tesla" },
  { label: "SPACEX Estates", href: "/estates" },
  { label: "Real Estate Investment", href: "/invest" },
  { label: "SPACEX AI Assistant", href: "/ai" },
  { label: "Luxury Cars", href: "/cars" },
  { label: "SUVs", href: "/suvs" },
  { label: "Sports Cars", href: "/sports-cars" },
  { label: "Supercars", href: "/supercars" },
  { label: "Electric Vehicles", href: "/electric" },
  { label: "Motorcycles", href: "/motorcycles" },
  { label: "Pickup Trucks", href: "/pickups" },
  { label: "Commercial Trucks", href: "/heavy-trucks" },
  { label: "Vans", href: "/vans" },
  { label: "Buses & Coaches", href: "/buses" },
  { label: "Classic Cars", href: "/classics" },
  { label: "Financing", href: "/financing" },
  { label: "Ownership Plans", href: "/ownership" },
  { label: "About SPACEX", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const OWNERSHIP_PLANS = [
  {
    key: "full-ownership",
    title: "Full Ownership",
    tag: "Own it. Drive it.",
    description:
      "Pay the full vehicle price and receive ownership according to the sales agreement. Clean papers, duty cleared, full handover.",
    eligibility: "Open to all verified buyers, individuals and businesses.",
    terms: "One-time payment · Immediate handover on cleared funds · Warranty where applicable",
    deposit: "$0 deposit — full payment",
    monthly: null as string | null,
  },
  {
    key: "flexible-financing",
    title: "Flexible Financing",
    tag: "Drive now, pay later.",
    description:
      "Spread the cost with structured deposits and repayment periods. Explore deposit amounts, terms and estimated monthly payments.",
    eligibility: "Verified ID, proof of income or business registration. Subject to approval.",
    terms: "10% – 50% deposit · 6 – 48 months · Transparent rate schedule",
    deposit: "From 10% deposit",
    monthly: "Estimated at checkout",
  },
  {
    key: "lease-to-own",
    title: "Lease-to-Own",
    tag: "A smarter way.",
    description:
      "Drive now and work toward ownership with clearly stated lease terms, mileage allowances and buyout options.",
    eligibility: "Eligible individuals and corporate clients after verification.",
    terms: "12 – 36 months · Stated buyout price · Maintenance options available",
    deposit: "First month + refundable security deposit",
    monthly: "Fixed monthly lease payment",
  },
  {
    key: "fleet",
    title: "Business & Fleet Packages",
    tag: "For your business.",
    description:
      "Acquire multiple vehicles for your operations with consolidated pricing, servicing schedules and account support.",
    eligibility: "Registered businesses and organisations.",
    terms: "3+ vehicles · Dedicated account manager · Servicing plans",
    deposit: "Structured per agreement",
    monthly: "Per-vehicle schedule",
  },
  {
    key: "ev",
    title: "Electric Mobility Packages",
    tag: "Charge ahead.",
    description:
      "Everything around EV ownership: charging considerations, battery health reports, maintenance guidance and home-charger referrals.",
    eligibility: "All EV buyers. Charging survey available in select cities.",
    terms: "Battery health report · Charger guidance · 12-month EV support",
    deposit: "As per vehicle plan",
    monthly: "As per vehicle plan",
  },
];
