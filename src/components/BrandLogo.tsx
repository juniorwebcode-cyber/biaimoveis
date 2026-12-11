import React from 'react';

/**
 * Exclusive open-form architectural monogram logo for Bia Luft Imóveis.
 * 100% transparent background, free-standing roofline & intertwined B & L letterforms
 * with no enclosing square, box, or circle.
 */
export function BrandLogo({
  variant = 'dark',
  className = 'h-9 w-9',
}: {
  variant?: 'dark' | 'light';
  className?: string;
}) {
  const primaryColor = variant === 'light' ? '#FFFFFF' : '#333652';
  const accentColor = variant === 'light' ? '#F8DCBF' : '#CB8E7E';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Open cantilevered architectural roofline (no box or circle enclosure) */}
      <path
        d="M8 22L32 9L56 22"
        stroke={accentColor}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 25H48"
        stroke={accentColor}
        strokeWidth="1.2"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      {/* Free-flowing interlocking B & L architectural monogram */}
      <path
        d="M22 30V51M22 30H31.5C34.8 30 37 31.8 37 34.6C37 37.1 35 38.8 32.2 39.2M22 39.4H32.6C36.1 39.4 38.6 41.5 38.6 44.7C38.6 48 36 50.2 32.2 50.2H22"
        stroke={primaryColor}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Sculptural L extension in champagne bronze */}
      <path
        d="M36.5 35.5V51H46.5"
        stroke={accentColor}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
