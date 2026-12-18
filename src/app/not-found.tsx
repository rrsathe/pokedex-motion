import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center">
      <span className="text-[14px] font-bold uppercase tracking-widest text-[#EA5D60]">
        404
      </span>
      <h1 className="mt-2 text-[28px] font-bold text-[#17171B]">
        Pokémon not found
      </h1>
      <p className="mt-2 max-w-sm text-[15px] text-[#747476]">
        That Pokédex entry doesn&apos;t exist or is outside the National
        Pokédex range.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-[10px] bg-[#EA5D60] px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#dc4f52]"
      >
        Back to Pokédex
      </Link>
    </main>
  );
}
