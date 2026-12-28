import { useId } from "react";

interface PokedexLogoProps {
  className?: string;
}

/**
 * Geometric Pokédex emblem with an orbital spring-motion arc.
 */
export function PokedexLogo({ className = "h-9 w-9" }: PokedexLogoProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const coralId = `pokedex-coral-${uid}`;
  const orbitId = `pokedex-orbit-${uid}`;

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={coralId}
          x1="18"
          y1="16"
          x2="102"
          y2="62"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FF787A" />
          <stop offset="100%" stopColor="#EA5D60" />
        </linearGradient>
        <linearGradient
          id={orbitId}
          x1="10"
          y1="20"
          x2="110"
          y2="100"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFD369" />
          <stop offset="100%" stopColor="#EA5D60" />
        </linearGradient>
      </defs>

      <path
        d="M23 30C34 15 54 9 74 14C96 20 110 41 107 64"
        stroke={`url(#${orbitId})`}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="106.5" cy="67" r="3.5" fill="#EA5D60" />

      <path
        d="M22 60C22 80.9868 39.0132 98 60 98C80.9868 98 98 80.9868 98 60H22Z"
        fill="#FFFFFF"
      />
      <path
        d="M32 82C41 90 56 94 72 91C84 88.5 93 78 96 66C92 84 77 96 59 96C47 96 38 90 32 82Z"
        fill="#F2F2F2"
      />

      <path
        d="M98 60C98 39.0132 80.9868 22 60 22C39.0132 22 22 39.0132 22 60H98Z"
        fill={`url(#${coralId})`}
      />

      <circle cx="60" cy="60" r="38" stroke="#17171B" strokeWidth="5.5" />
      <path
        d="M22 60H44M76 60H98"
        stroke="#17171B"
        strokeWidth="5.5"
        strokeLinecap="round"
      />

      <path
        d="M35 42C39.5 34.5 47.5 30 56.5 29.5"
        stroke="#FFFFFF"
        strokeOpacity="0.55"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      <circle
        cx="60"
        cy="60"
        r="16"
        fill="#FFFFFF"
        stroke="#17171B"
        strokeWidth="5.5"
      />
      <circle cx="60" cy="60" r="7.5" fill="#EA5D60" />
      <circle cx="57.8" cy="57.8" r="2.2" fill="#FFFFFF" fillOpacity="0.85" />
    </svg>
  );
}
