// src/lib/fleet.js
// ──────────────────────────────────────────────────────────────────────────────
// Single source of truth for the Slique fleet.
//
// Both the public landing page (FleetSection) and the admin command center
// (/manage) import from here, so vehicle names, types, and daily rates never
// drift between what a customer sees and what the admin schedule shows.
//
//   • CHAUFFEUR_VEHICLES — the original chauffeured line (hourly / by-trip).
//   • DAILY_RENTALS      — the self-drive performance line (priced per day).
//
// Edit a car's `rate` here and it updates everywhere at once.
// ──────────────────────────────────────────────────────────────────────────────

// ── Chauffeur fleet (the original business) ──────────────────────────────────
export const CHAUFFEUR_VEHICLES = [
  {
    name: "Cadillac Escalade SUV - Black",
    subtitle: "Executive Class",
    image: "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/695c5a13600f408b85ae7545/3a79fb852_sliqueescalade.png",
    passengers: "Up to 6",
    luggage: "6 Large Bags",
    features: ["Presidential Seats", "Drink Refrigerator", "Ambient Lighting", "Tinted Windows"],
    type: "escalade_suv",
  },
  {
    name: "Mercedes Benz Maybach - Black",
    subtitle: "Executive Class",
    image: "/slique_maybach.png",
    passengers: "Up to 2",
    luggage: "2 Large Bags",
    features: ["Presidential Seats", "Drink Refrigerator", "Ambient Lighting", "Tinted Windows"],
    type: "mercedes_amg",
  },
  {
    name: "Mercedes Benz Sprinter - Black",
    subtitle: "Executive Class",
    image: "/slique_van.png",
    passengers: "Up to 15",
    luggage: "15 Large Bags",
    features: ["VIP Lounge Interior", "Noise Insulation", "Ambient Lighting", "Tinted Windows"],
    type: "mercedes_sprinter",
  },
];

// ── Rental cities ────────────────────────────────────────────────────────────
// Cars without a `city` field are Minneapolis ('msp'). Expansion cars carry a
// `city` id and a distinct `type` so admin schedules never mix markets.
// `deposit` (optional) renders a required-deposit note above that city's cars.
export const RENTAL_CITIES = [
  // Display order of the city toggle: Minnesota sits in the middle.
  // Add `preview: true` to show a city only on /more, not on the main site.
  // `outline` is the state's border as an SVG path on a 24×24 grid (simplified
  // from US Census shapes); a city without one shows a map pin instead.
  { id: 'phx', label: 'Arizona', abbr: 'AZ',
    outline: 'M5.8 2L20.4 2L20.4 22L14.5 22L3.6 18L4.6 16.8L3.8 15.2L4.4 13L5.6 11.8L4.1 9.7L3.8 5.3L5.5 5.6Z' },
  { id: 'msp', label: 'Minnesota', abbr: 'MN',
    outline: 'M3 3.4L7.8 3.4L8.3 2.1L8.9 4.2L11 5.1L12.9 4.7L16.2 6.8L17.8 6L21.1 6.9L14.5 11.5L14.5 13.5L13.2 14.7L13.3 18L16.5 20.4L17 22L4.8 22Z' },
  { id: 'tx',  label: 'Texas', abbr: 'TX',
    outline: 'M16.3 21.5L13.5 20.6L10 14.8L8.5 14.6L6.9 16L2 11L7.5 10.8L7.5 2.5L12.1 2.5L12.1 6.1L13.4 6.8L21.2 8L21.5 14.9L16.4 18.2Z' },
];

// ── Daily rentals (the new self-drive performance line) ──────────────────────
// Specs are real-world figures; `rate` is the daily price — edit freely.
export const DAILY_RENTALS = [
  // `nameLines` (optional) controls the two-line title split on rental cards:
  // brand on line 1, model on line 2. Cards without it show the name on one
  // line plus a blank second line so every card title occupies equal height.
  {
    name: "Mercedes-AMG C43",
    nameLines: ["Mercedes-AMG", "C43"],
    tagline: "Sport Sedan",
    image: "/slique_amg.png",
    hp: 402, zeroToSixty: "4.6s", topSpeed: "155", drive: "AWD",
    rate: 149,
    type: "amg_c43",
    body: "sedan", brand: "mercedes",
  },
  {
    name: "Cadillac Escalade",
    tagline: "Full-Size Luxury SUV",
    image: "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/695c5a13600f408b85ae7545/3a79fb852_sliqueescalade.png",
    hp: 420, zeroToSixty: "5.8s", topSpeed: "112", drive: "AWD",
    rate: 249,
    type: "cadillac_escalade",
    body: "suv", brand: "cadillac",
  },
  {
    name: "Tesla Model Y",
    tagline: "Electric",
    image: "/slique_tesla.png",
    hp: 456, zeroToSixty: "3.5s", topSpeed: "155", drive: "AWD · EV",
    rate: 149,
    type: "tesla_model_y",
    body: "suv", brand: "tesla",
  },
  {
    name: "Mercedes-Benz G-Wagon",
    nameLines: ["Mercedes-Benz", "G-Wagon"],
    tagline: "Luxury SUV",
    image: "/slique_wagon.png",
    hp: 577, zeroToSixty: "4.5s", topSpeed: "149", drive: "AWD",
    rate: 649,
    type: "g_wagon",
    body: "suv", brand: "mercedes",
    inquiryOnly: true,
    // Starts a new row on wide screens so it sits beside the Corvette.
    rowBreakBefore: true,
  },
  {
    name: "Corvette C8",
    tagline: "Mid-Engine Supercar",
    image: "/slique_corvette.png",
    hp: 495, zeroToSixty: "2.9s", topSpeed: "194", drive: "RWD",
    rate: 429,
    type: "corvette_c8",
    body: "coupe", brand: "corvette",
    inquiryOnly: true,
  },

  // ── Arizona ────────────────────────────────────────────────────────────────
  {
    name: "Cadillac Escalade",
    tagline: "Full-Size Luxury SUV",
    image: "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/695c5a13600f408b85ae7545/3a79fb852_sliqueescalade.png",
    hp: 420, zeroToSixty: "5.8s", topSpeed: "112", drive: "AWD",
    rate: 299,
    type: "cadillac_escalade_phx",
    body: "suv", brand: "cadillac",
    inquiryOnly: true,
    city: "phx",
  },
  {
    name: "Tesla Model 3",
    tagline: "Electric",
    image: null, // no Model 3 photo yet — card shows a plain dark panel
    hp: 394, zeroToSixty: "4.2s", topSpeed: "125", drive: "AWD · EV",
    rate: 149,
    type: "tesla_model_3_phx",
    body: "sedan", brand: "tesla",
    inquiryOnly: true,
    // Unavailable from today through this date (inclusive) — remove to reopen.
    blockedThrough: "2027-02-13",
    city: "phx",
  },
  {
    name: "Mercedes S-580",
    nameLines: ["Mercedes-Benz", "S-580"],
    tagline: "Flagship Luxury Sedan",
    // Photo pending: the card shows a dark placeholder until this file exists.
    image: "/slique_s580.png",
    hp: 496, zeroToSixty: "4.4s", topSpeed: "130", drive: "AWD",
    rate: 399,
    // Internal booking id, kept from the S-550 so existing bookings still match.
    type: "mercedes_s550_phx",
    body: "sedan", brand: "mercedes",
    inquiryOnly: true,
    city: "phx",
  },
  {
    name: "Corvette C8",
    tagline: "Mid-Engine Supercar",
    image: "/slique_corvette.png",
    hp: 495, zeroToSixty: "2.9s", topSpeed: "194", drive: "RWD",
    rate: 399,
    type: "corvette_c8_phx",
    body: "coupe", brand: "corvette",
    inquiryOnly: true,
    city: "phx",
  },

  // ── Texas ──────────────────────────────────────────────────────────────────
  {
    name: "Cadillac Escalade",
    tagline: "Full-Size Luxury SUV",
    image: "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/695c5a13600f408b85ae7545/3a79fb852_sliqueescalade.png",
    hp: 420, zeroToSixty: "5.8s", topSpeed: "112", drive: "AWD",
    rate: 299,
    type: "cadillac_escalade_tx",
    body: "suv", brand: "cadillac",
    inquiryOnly: true,
    city: "tx",
  },
  {
    name: "Tesla Model 3",
    tagline: "Electric",
    image: null, // no Model 3 photo yet — card shows a plain dark panel
    hp: 394, zeroToSixty: "4.2s", topSpeed: "125", drive: "AWD · EV",
    rate: 149,
    type: "tesla_model_3_tx",
    body: "sedan", brand: "tesla",
    inquiryOnly: true,
    city: "tx",
  },
  {
    name: "Mercedes S-580",
    nameLines: ["Mercedes-Benz", "S-580"],
    tagline: "Flagship Luxury Sedan",
    // Photo pending: the card shows a dark placeholder until this file exists.
    image: "/slique_s580.png",
    hp: 496, zeroToSixty: "4.4s", topSpeed: "130", drive: "AWD",
    rate: 399,
    // Internal booking id, kept from the S-550 so existing bookings still match.
    type: "mercedes_s550_tx",
    body: "sedan", brand: "mercedes",
    inquiryOnly: true,
    city: "tx",
  },
  {
    name: "Corvette C8",
    tagline: "Mid-Engine Supercar",
    image: "/slique_corvette.png",
    hp: 495, zeroToSixty: "2.9s", topSpeed: "194", drive: "RWD",
    rate: 399,
    type: "corvette_c8_tx",
    body: "coupe", brand: "corvette",
    inquiryOnly: true,
    city: "tx",
  },
];

// ── Combined views ───────────────────────────────────────────────────────────
// Every vehicle, tagged with its category and a short display name, in the
// order the admin schedule should list them: daily rentals first (the focus of
// the command center), chauffeur fleet after.
const cityAbbr = (id) => RENTAL_CITIES.find(c => c.id === id)?.abbr ?? id.toUpperCase();

export const ALL_VEHICLES = [
  ...DAILY_RENTALS.map(v => ({
    type: v.type,
    name: v.name,
    // Tag non-Minneapolis cars so admin schedules distinguish the markets
    // (the Texas Corvette would otherwise be indistinguishable from the MSP one).
    shortName: v.city ? `${v.name} (${cityAbbr(v.city)})` : v.name,
    image: v.image,
    rate: v.rate,
    category: 'rental',
    city: v.city ?? 'msp',
    blockedThrough: v.blockedThrough ?? null,
  })),
  ...CHAUFFEUR_VEHICLES.map(v => ({
    type: v.type,
    name: v.name,
    // Trim the trailing " - Black" / class for a tighter schedule label.
    shortName: v.name.replace(/\s*-\s*Black$/i, ''),
    image: v.image,
    rate: null,
    category: 'chauffeur',
    city: 'msp', // chauffeur service is Minnesota-only
    blockedThrough: null,
  })),
];

// The fleet grouped by state, in the same order as the public city toggle.
export const FLEET_BY_CITY = RENTAL_CITIES.map(c => ({
  ...c,
  vehicles: ALL_VEHICLES.filter(v => v.city === c.id),
}));

// Names for cars no longer on the site, so their old bookings stay readable.
const RETIRED_LABELS = {
  mercedes_limo: 'Mercedes Limousine',
  amg_gls63: 'Mercedes-AMG GLS 63',
  amg_cle53: 'Mercedes-AMG CLE 53',
  corvette_c8_z06: 'Corvette C8 Z06',
  porsche_718s: 'Porsche 718 S',
  tesla_model_y_phx: 'Tesla Model Y (AZ)',
  maybach_gls600_atl: 'Mercedes-Maybach GLS 600 (Atlanta)',
  corvette_c8_z06_atl: 'Corvette C8 Z06 (Atlanta)',
  cadillac_escalade_bos: 'Cadillac Escalade (Boston)',
  corvette_c8_bos: 'Corvette C8 (Boston)',
  porsche_911_bos: 'Porsche 911 (Boston)',
  g_wagon_brabus_bos: 'Mercedes G-Wagon Brabus (Boston)',
  luxury_sedan: 'Luxury Sedan',
  luxury_suv: 'Luxury SUV',
};

// type → vehicle meta, for O(1) lookups in the admin + booking flows.
export const VEHICLE_BY_TYPE = ALL_VEHICLES.reduce((acc, v) => {
  acc[v.type] = v;
  return acc;
}, {});

// Human label for a vehicle_type string, with a graceful fallback.
export function vehicleLabel(type) {
  return VEHICLE_BY_TYPE[type]?.shortName || RETIRED_LABELS[type] || type || '—';
}

// Daily rate for a vehicle_type (null for chauffeur vehicles / unknowns).
export function vehicleRate(type) {
  return VEHICLE_BY_TYPE[type]?.rate ?? null;
}
