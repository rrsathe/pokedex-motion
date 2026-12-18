import type { PokemonType } from "@/types/pokedex";

interface TypeIconProps {
  type: PokemonType;
  className?: string;
}

export function TypeIcon({ type, className = "w-3.5 h-3.5" }: TypeIconProps) {
  switch (type) {
    case "normal":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4" fill="rgba(0,0,0,0.22)" />
        </svg>
      );
    case "fire":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12.9 2.2c.6 3.5-1.2 5.4-2.8 7-1.4 1.4-2.6 2.6-2.4 4.8.2 2 1.7 3.6 3.8 3.9-1.2-1.1-1.5-2.9-.5-4.3.7-1 1.7-1.6 2.2-2.9 1.6 1.2 2.8 3.1 2.7 5.3-.1 3-2.6 5.4-5.7 5.4-3.7 0-6.7-3-6.7-6.8 0-3.3 2.1-5.6 4.2-7.8 1.9-2 3.8-3.9 5.2-4.6z" />
        </svg>
      );
    case "water":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2.5C8.2 7.4 5.5 11.1 5.5 14.8a6.5 6.5 0 0 0 13 0c0-3.7-2.7-7.4-6.5-12.3zm-2.3 13.7a2.8 2.8 0 0 1-.8-2.3.75.75 0 1 1 1.5.2c-.1.7.1 1.2.4 1.5.4.3.9.4 1.5.3a.75.75 0 0 1 .2 1.5c-1.1.2-2.1-.3-2.8-1.2z" />
        </svg>
      );
    case "electric":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M13.5 2L5.5 13.5h5.8L9.8 22l8.7-12h-5.8L13.5 2z" />
        </svg>
      );
    case "grass":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M19.5 4.5C12.2 4.5 6.2 9.4 5.2 16.2c-.1.8.2 1.6.7 2.2l5.7-5.7a.75.75 0 0 1 1.06 1.06l-5.7 5.7c.7.4 1.6.6 2.5.4 6.6-1.1 10.6-6.9 10.6-14.2 0-.6-.4-1.2-1.1-1.2z" />
        </svg>
      );
    case "ice":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2l2.6 4.5L12 11 9.4 6.5 12 2zm0 11l2.6 4.5L12 22l-2.6-4.5L12 13zM3.3 7l5.2.1 2.6 4.4-5.2-.1L3.3 7zm9.6 5.5l5.2-.1 2.6 4.4-5.2.1-2.6-4.4zm-9.6 4.4l2.6-4.4 5.2-.1-2.6 4.4-5.2.1zm12.2-9.8l5.2-.1-2.6 4.5-5.2-.1 2.6-4.3z" />
        </svg>
      );
    case "fighting":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M7.5 6.5a2 2 0 0 1 2 2v2h1V7.5a2 2 0 0 1 4 0v3h1v-2a2 2 0 0 1 4 0v5.3c0 3.7-2.8 6.7-6.5 6.7h-1.2c-3.1 0-5.8-2.3-6.3-5.3L4.7 12a1.7 1.7 0 0 1 2.8-1.8V8.5a2 2 0 0 1 0-2z" />
        </svg>
      );
    case "poison":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 3a8 8 0 0 0-8 8c0 2.9 1.6 5.4 4 6.8V20a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.2c2.4-1.4 4-3.9 4-6.8a8 8 0 0 0-8-8zm-2.8 9.2a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.6zm5.6 0a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.6z" />
        </svg>
      );
    case "ground":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M2 18h20l-4.5-9-3.5 5-4-8L2 18z" />
        </svg>
      );
    case "flying":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M21 5.5c-5.6.5-10.2 3.1-13 7.1-1.3-.3-2.9.2-4 1.3l3.1 1.4-2.1 2.6 3.5-1.1 1.3 2.7c1.4-1.3 1.9-3 1.5-4.4 3.9-2.2 7.2-5.4 9.7-9.6z" />
        </svg>
      );
    case "psychic":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 5C6.8 5 2.5 8.5 1.2 12c1.3 3.5 5.6 7 10.8 7s9.5-3.5 10.8-7C21.5 8.5 17.2 5 12 5zm0 11.2A4.2 4.2 0 1 1 12 7.8a4.2 4.2 0 0 1 0 8.4zm0-6.2a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" />
        </svg>
      );
    case "bug":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M15.5 6.4l1.8-2.1a.75.75 0 0 0-1.1-1L14.3 5.5a5.5 5.5 0 0 0-4.6 0L7.8 3.3a.75.75 0 1 0-1.1 1l1.8 2.1A5.9 5.9 0 0 0 6 11v2H4a.75.75 0 0 0 0 1.5h2v1.2l-1.8 1.5a.75.75 0 1 0 1 1.1l1.4-1.2A6 6 0 0 0 12 20a6 6 0 0 0 5.4-2.9l1.4 1.2a.75.75 0 0 0 1-1.1L18 15.7v-1.2h2a.75.75 0 0 0 0-1.5h-2v-2c0-1.9-.9-3.6-2.5-4.6z" />
        </svg>
      );
    case "rock":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M8.5 3.5l7.5 1.2 4.5 6.8-2.8 7.5-8.2 1.5L3.5 15l1.5-8 3.5-3.5z" />
        </svg>
      );
    case "ghost":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2.5A7.5 7.5 0 0 0 4.5 10v10.2c0 .6.7 1 1.2.6l2.3-1.8 2 1.8c.4.4 1 .4 1.4 0l2-1.8 2 1.8c.4.4 1 .4 1.4 0l2.3 1.8c.5.4 1.2 0 1.2-.6V10A7.5 7.5 0 0 0 12 2.5zm-2.8 9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5.6 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" />
        </svg>
      );
    case "dragon":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M18.5 4.2c-2.6-.7-5.6.3-7.3 2.5-1.1 1.4-1.5 3.2-1 5 .4 1.5 1.6 2.5 3 2.5 1 0 1.8-.6 2.1-1.5.2-.7 0-1.5-.6-1.9-.5-.3-1.2-.2-1.6.3-.2.3-.1.8.2 1-.4.2-.9.1-1.2-.3-.5-.7-.4-1.7.2-2.4 1-1.1 2.7-1.4 4.1-.8 2 .9 3 3.3 2.1 5.6-1.1 2.8-4.4 4.3-7.6 3.5-3.9-1-6.5-4.7-6-8.8.4-3.1 2.6-5.5 5.4-6.4-4.2.5-7.6 3.8-8.1 8.1-.7 5.3 3 10.2 8.2 11.1 5.4.9 10.5-2.7 11.5-8.1.7-3.9-.9-7.9-3.9-9.4z" />
        </svg>
      );
    case "dark":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M15.8 3.2A8.8 8.8 0 1 0 20.8 17a7.3 7.3 0 0 1-5-13.8z" />
        </svg>
      );
    case "steel":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2.5l8.2 4.7v9.6L12 21.5l-8.2-4.7V7.2L12 2.5zm0 5.3a4.2 4.2 0 1 0 0 8.4 4.2 4.2 0 0 0 0-8.4z" />
        </svg>
      );
    case "fairy":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2.5l2.3 5.8 6.2.6-4.7 4.1 1.4 6.1L12 15.8l-5.2 3.3 1.4-6.1-4.7-4.1 6.2-.6L12 2.5z" />
        </svg>
      );
  }
}
