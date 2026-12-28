import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { PokedexStoreProvider } from "@/context/PokedexStore";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Pokédex",
  description:
    "Search for Pokémon by name, National Pokédex number, generation, type, weakness, height, and weight.",
  icons: {
    icon: "/pokedex-logo.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${plusJakarta.variable} h-full antialiased`}>
      <body className="min-h-full bg-white text-[#17171B] font-sans selection:bg-[#EA5D60]/20">
        <PokedexStoreProvider>{children}</PokedexStoreProvider>
      </body>
    </html>
  );
}
