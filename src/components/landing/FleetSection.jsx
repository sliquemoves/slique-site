import React, { useState, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { Users, Gauge, Cog, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import RentalInquiryModal from './RentalInquiryModal';
import ChauffeurBookingModal from './ChauffeurBookingModal';
import { CHAUFFEUR_VEHICLES as vehicles, DAILY_RENTALS as rentals, RENTAL_CITIES } from '@/lib/fleet';

// Daily-rental filters — matched against each car's `body` / `brand` tag.
const FILTERS = ['coupe', 'suv', 'mercedes', 'corvette'];
// Price sort options.
const SORTS = [{ id: 'asc', label: 'Low → Hi' }, { id: 'desc', label: 'Hi → Low' }];

// Image with a graceful gradient fallback if the photo isn't present yet.
function CarImage({ src, alt }) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className="w-full h-full"
      style={{ background: 'linear-gradient(135deg, #1a1a1a 0%, #0a0a0a 60%, #000 100%)' }}
    >
      {src && !failed && (
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      )}
    </div>
  );
}

// ── Segmented toggle ─────────────────────────────────────────────────────────
function FleetToggle({ value, onChange }) {
  const tabs = [
    { id: 'chauffeur', label: 'Chauffeur' },
    { id: 'rentals',   label: 'Daily Rentals' },
  ];
  return (
    <div className="flex justify-center mb-10 md:mb-14">
      <div
        className="relative inline-flex p-1"
        style={{ border: '1px solid rgba(255,255,255,0.18)', borderRadius: 9999 }}
      >
        {tabs.map(tab => {
          const active = value === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className="relative px-4 py-2 text-[10px] tracking-[0.2em] uppercase font-medium transition-colors duration-300"
              style={{ borderRadius: 9999, color: active ? '#000' : 'rgba(255,255,255,0.6)', zIndex: 1 }}
            >
              {active && (
                <motion.span
                  layoutId="fleet-toggle-pill"
                  className="absolute inset-0"
                  style={{ background: '#fff', borderRadius: 9999, zIndex: -1 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// State outline drawn like the lucide icons (24×24 grid, 2px rounded stroke,
// inherits the button's color). Falls back to a pin if there's no outline.
function CityIcon({ outline }) {
  if (!outline) return <MapPin className="w-3 h-3" />;
  return (
    <svg
      className="w-3 h-3 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={outline} />
    </svg>
  );
}

// ── City toggle ──────────────────────────────────────────────────────────────
// Leads the fleet section: the larger of the two pill toggles, with a state
// outline on each. Padding and tracking tighten on phones so all cities fit. Chauffeur service only
// exists in Minnesota, so the Chauffeur/Rentals toggle renders below this
// only when Minnesota is selected — other cities go straight to rentals.
function CityToggle({ value, onChange, cities }) {
  return (
    <div className="flex justify-center mb-6 md:mb-8">
      <div
        className="relative inline-flex p-1"
        style={{ border: '1px solid rgba(255,255,255,0.18)', borderRadius: 9999 }}
      >
        {cities.map(cityOpt => {
          const active = value === cityOpt.id;
          return (
            <button
              key={cityOpt.id}
              type="button"
              onClick={() => onChange(cityOpt.id)}
              className="relative inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-6 md:px-8 py-3 text-[11px] tracking-[0.12em] sm:tracking-[0.2em] uppercase font-medium transition-colors duration-300"
              style={{ borderRadius: 9999, color: active ? '#000' : 'rgba(255,255,255,0.6)', zIndex: 1 }}
            >
              {active && (
                <motion.span
                  layoutId="city-toggle-pill"
                  className="absolute inset-0"
                  style={{ background: '#fff', borderRadius: 9999, zIndex: -1 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <CityIcon outline={cityOpt.outline} />
              {cityOpt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── Rental card ──────────────────────────────────────────────────────────────
function RentalCard({ rental, index, onRequest }) {
  const specs = [
    { icon: Gauge, label: 'Horsepower', value: `${rental.hp}` },
    { icon: Cog,   label: 'Drivetrain', value: rental.drive },
  ];
  // Two-line title: split names (fleet.js `nameLines`) put the model on line 2;
  // single-line names get a blank second line so all card titles match height.
  const [titleLine1, titleLine2] = rental.nameLines ?? [rental.name];
  return (
    <motion.div
      className="group w-full overflow-hidden flex flex-col border border-white/15 hover:border-white/35 transition-colors duration-300"
      style={{
        borderRadius: '20px',
        background: 'rgba(255,255,255,0.02)',
      }}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: (index % 3) * 0.1 }}
    >
      <div className="relative overflow-hidden">
        <div className="aspect-[16/10] overflow-hidden">
          <CarImage src={rental.image} alt={rental.name} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
        {/* Rate badge */}
        <div
          className="absolute top-3 right-3 px-3 py-1.5 text-xs text-white rounded-full border border-white/25"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}
        >
          <span className="font-semibold">${rental.rate}</span>
          <span className="text-white/60">/day</span>
        </div>
      </div>

      <div className="p-6 flex flex-col flex-1">
        <h3 className="text-sm text-gray-200 tracking-[0.4em] uppercase font-medium text-center mb-5">
          <span className="block whitespace-nowrap">{titleLine1}</span>
          <span className="block whitespace-nowrap">{titleLine2 ?? ' '}</span>
        </h3>

        {/* Performance spec grid */}
        <div className="grid grid-cols-2 gap-px mb-6" style={{ background: 'rgba(255,255,255,0.08)' }}>
          {specs.map(s => (
            <div key={s.label} className="bg-black px-3 py-3 text-center">
              <div className="flex items-center justify-center gap-1.5 text-gray-500 mb-1">
                <s.icon className="w-3 h-3" />
                <span className="text-[9px] tracking-[0.15em] uppercase">{s.label}</span>
              </div>
              <span className="text-white text-sm font-medium">{s.value}</span>
            </div>
          ))}
        </div>

        <Button
          onClick={() => onRequest(rental)}
          className="w-full mt-auto bg-white text-black hover:bg-gray-100 tracking-[0.15em] uppercase text-xs py-5 rounded-full"
        >
          Book
        </Button>
      </div>
    </motion.div>
  );
}

// `showCityFilter` gates the Atlanta expansion: false (the default, used by the
// main site) hides the city toggle and shows only Minneapolis cars; true (the
// /atl preview page) adds the Minneapolis/Atlanta toggle. To launch the
// expansion site-wide, pass showCityFilter on the main Home page.
// `includePreviewCities` adds cities flagged `preview` (e.g. Boston) — only
// the /more page passes it.
export default function FleetSection({ showCityFilter = false, includePreviewCities = false }) {
  const cities = RENTAL_CITIES.filter(c => includePreviewCities || !c.preview);
  const [tab, setTab] = useState('chauffeur');
  const [activeRental, setActiveRental] = useState(null);
  const [activeVehicle, setActiveVehicle] = useState(null);
  const [city, setCity] = useState('msp');
  const [filter, setFilter] = useState(null);
  const [sort, setSort] = useState(null);

  // Fade the fleet section in as it's scrolled to, and back out when the user
  // scrolls up toward the hero (opacity tracks the section's top vs viewport).
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'start start'] });
  const fleetOpacity = useTransform(scrollYProgress, [0, 0.4], [0, 1]);

  // Chauffeur service is Minnesota-only: other cities hide the
  // Chauffeur/Rentals toggle and force the rentals panel.
  const chauffeurAvailable = !showCityFilter || city === 'msp';
  const effectiveTab = chauffeurAvailable ? tab : 'rentals';
  // City metadata — e.g. Boston carries a required-deposit note.
  const activeCity = cities.find(c => c.id === city);

  // City first (no `city` field = Minnesota), then the category filter.
  const cityRentals = rentals.filter(r => (r.city ?? 'msp') === city);
  // A car matches the active filter by body type OR brand. No filter = all.
  const filtered = filter
    ? cityRentals.filter(r => r.body === filter || r.brand === filter)
    : cityRentals;
  // A category filter auto-sorts low→high; the manual sort buttons only apply
  // (and only show) when no category filter is active.
  const effectiveSort = filter ? 'asc' : sort;
  const visibleRentals = effectiveSort
    ? [...filtered].sort((a, b) => (effectiveSort === 'asc' ? a.rate - b.rate : b.rate - a.rate))
    : filtered;

  return (
    <section id="fleet" ref={sectionRef} className="bg-black pt-0 pb-8 px-0 md:px-6 scroll-mt-20">
      <motion.div style={{ opacity: fleetOpacity }} className="max-w-7xl mx-auto">
        {/* The city toggle leads the section in place of a visible headline;
            this heading is for screen readers and search engines only. */}
        <h2 className="sr-only">Our Fleet</h2>

        {showCityFilter && (
          <CityToggle cities={cities} value={city} onChange={c => { setCity(c); setFilter(null); }} />
        )}
        {chauffeurAvailable && <FleetToggle value={tab} onChange={setTab} />}

        <AnimatePresence mode="wait">
          {effectiveTab === 'chauffeur' ? (
            <motion.div
              key="chauffeur"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              // Same sizing as the daily-rental grid: 1/2/3/4 columns, centered.
              className="flex flex-wrap justify-center gap-x-6 px-4 md:px-0"
            >
              {vehicles.map((vehicle, index) => (
                <div
                  key={vehicle.name}
                  className="w-full mb-6 sm:w-[calc(50%_-_12px)] lg:w-[calc(33.333%_-_16px)] xl:w-[calc(25%_-_18px)]"
                >
                <motion.div
                  className="group w-full h-full overflow-hidden flex flex-col border border-white/15 hover:border-white/35 transition-colors duration-300"
                  style={{
                    borderRadius: '20px',
                    background: 'rgba(255,255,255,0.02)',
                  }}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: (index % 3) * 0.1 }}
                >
                  <div className="relative overflow-hidden">
                    <div className="aspect-[16/10] overflow-hidden">
                      <img
                        src={vehicle.image}
                        alt={vehicle.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                  </div>

                  <div className="p-6 flex flex-col flex-1 gap-4 text-center">
                    <div>
                      <p className="text-gray-500 text-[10px] tracking-[0.2em] uppercase mb-2">{vehicle.subtitle}</p>
                      <h3 className="text-sm text-gray-200 tracking-[0.3em] uppercase font-medium">{vehicle.name}</h3>
                    </div>

                    <div className="flex text-sm justify-center">
                      <div className="flex items-center gap-2 text-gray-400">
                        <Users className="w-4 h-4" />
                        <span>{vehicle.passengers}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 justify-center">
                      {vehicle.features.map((feature) => (
                        <span
                          key={feature}
                          className="text-[10px] text-gray-500 border border-white/10 px-2.5 py-1 tracking-wide"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>

                    <Button
                      onClick={() => setActiveVehicle(vehicle)}
                      className="w-full mt-auto bg-white text-black hover:bg-gray-100 tracking-[0.15em] uppercase text-xs py-5 rounded-full"
                    >
                      Reserve
                    </Button>
                  </div>
                </motion.div>
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="rentals"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Price sort for every city; category filters only for Minnesota
                  (chauffeurAvailable), since Arizona and Texas stock too few cars
                  for them. Click an active one to clear it. In Minnesota the
                  negative top margin tucks this under the Chauffeur/Rentals
                  toggle's bottom margin. */}
              <div className={`${chauffeurAvailable ? '-mt-6 md:-mt-8 ' : ''}mb-8 md:mb-10 flex flex-col items-center gap-3`}>
                {chauffeurAvailable && (
                <div className="flex items-center justify-center gap-x-5 gap-y-2 flex-wrap">
                  {FILTERS.map(opt => {
                    const active = filter === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setFilter(active ? null : opt)}
                        className={`text-[10px] tracking-[0.25em] uppercase pb-0.5 border-b transition-colors ${active ? 'text-white border-white' : 'text-gray-500 border-transparent hover:text-gray-300'}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                )}
                {!filter && (
                  <div className="flex items-center justify-center gap-x-5">
                    {SORTS.map(s => {
                      const active = sort === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setSort(active ? null : s.id)}
                          className={`text-[10px] tracking-[0.2em] uppercase pb-0.5 border-b transition-colors ${active ? 'text-white border-white' : 'text-gray-500 border-transparent hover:text-gray-300'}`}
                        >
                          {s.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Minimal deposit note (e.g. Boston) — sits between the city
                  toggle and the cards, in the site's micro-label voice. */}
              {showCityFilter && activeCity?.deposit && (
                <p className="text-center text-[10px] tracking-[0.25em] uppercase text-gray-500 mb-8 md:mb-10">
                  ${activeCity.deposit} deposit required
                </p>
              )}

              {visibleRentals.length === 0 ? (
                <p className="text-center text-gray-600 text-[11px] tracking-[0.25em] uppercase py-16">
                  None available
                </p>
              ) : (
                // Flex + justify-center: 2/3/4 columns; partial last rows auto-center.
                // Row spacing comes from each card's mb-6 (not row-gap) so a
                // zero-height row break adds no extra space.
                <div className="flex flex-wrap justify-center gap-x-6 px-4 md:px-0">
                  {visibleRentals.map((rental, index) => (
                    <React.Fragment key={rental.type}>
                      {/* rowBreakBefore pushes a card to a new row on wide
                          screens — only in the default (unfiltered, unsorted) order. */}
                      {rental.rowBreakBefore && !filter && !sort && (
                        <div className="hidden lg:block basis-full h-0" aria-hidden="true" />
                      )}
                      <div className="w-full mb-6 sm:w-[calc(50%_-_12px)] lg:w-[calc(33.333%_-_16px)] xl:w-[calc(25%_-_18px)]">
                        <RentalCard rental={rental} index={index} onRequest={setActiveRental} />
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <RentalInquiryModal car={activeRental} onClose={() => setActiveRental(null)} />
      <ChauffeurBookingModal vehicle={activeVehicle} onClose={() => setActiveVehicle(null)} />
    </section>
  );
}
