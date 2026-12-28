// src/components/CityIcon.jsx
// State outline drawn like the lucide icons (24×24 grid, 2px rounded stroke,
// inherits the surrounding text color). `outline` comes from RENTAL_CITIES in
// lib/fleet.js; without one it falls back to a map pin.
import { MapPin } from 'lucide-react';

export default function CityIcon({ outline, size = 12 }) {
  if (!outline) return <MapPin size={size} style={{ flexShrink: 0 }} />;
  return (
    <svg
      width={size}
      height={size}
      style={{ flexShrink: 0 }}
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
