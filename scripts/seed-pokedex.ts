import fs from "node:fs/promises";
import path from "node:path";
import {
  POKEMON_TYPES,
  type EvolutionDetailLabel,
  type EvolutionNode,
  type PokemonEntry,
  type PokemonType,
  type StatValues,
  type TypeChart,
} from "../src/types/pokedex";

const POKEAPI_BASE = "https://pokeapi.co/api/v2";
const CACHE_DIR = path.join(process.cwd(), ".cache", "pokeapi");
const DATA_DIR = path.join(process.cwd(), "src", "data");
const SPRITES_DIR = path.join(process.cwd(), "public", "sprites", "artwork");

interface CliOptions {
  maxId?: number;
  concurrency: number;
  refresh: boolean;
  downloadSprites: boolean;
}

function parseCliArgs(argv: string[]): CliOptions {
  const opts: CliOptions = {
    concurrency: 6,
    refresh: false,
    downloadSprites: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--max-id" && argv[i + 1]) {
      const parsed = Number.parseInt(argv[i + 1], 10);
      if (Number.isFinite(parsed) && parsed > 0) opts.maxId = parsed;
      i += 1;
    } else if (arg === "--concurrency" && argv[i + 1]) {
      const parsed = Number.parseInt(argv[i + 1], 10);
      if (Number.isFinite(parsed) && parsed > 0) opts.concurrency = Math.min(parsed, 20);
      i += 1;
    } else if (arg === "--refresh") {
      opts.refresh = true;
    } else if (arg === "--download-sprites") {
      opts.downloadSprites = true;
    }
  }

  return opts;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cacheFilePath(url: string): string {
  const key = url.replace(POKEAPI_BASE, "").replace(/^\/+/, "");
  const safe = key.replace(/[^a-zA-Z0-9_-]/g, "_") || "root";
  return path.join(CACHE_DIR, `${safe}.json`);
}

async function fetchJson<T>(url: string, refresh: boolean): Promise<T> {
  const filePath = cacheFilePath(url);

  if (!refresh) {
    try {
      const cached = await fs.readFile(filePath, "utf8");
      return JSON.parse(cached) as T;
    } catch {
      // Cache miss; proceed to network fetch
    }
  }

  const maxAttempts = 6;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": "pokedex-nextjs-seeder/1.0",
          Accept: "application/json",
        },
      });

      if (res.status === 429 || res.status >= 500) {
        const retryAfterRaw = res.headers.get("retry-after");
        const retryAfterSec = retryAfterRaw ? Number.parseFloat(retryAfterRaw) : Number.NaN;
        const baseDelay = Number.isFinite(retryAfterSec)
          ? retryAfterSec * 1000
          : Math.min(30000, 600 * 2 ** (attempt - 1));
        const jitter = Math.floor(Math.random() * 350);
        await sleep(baseDelay + jitter);
        continue;
      }

      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }

      const data = (await res.json()) as T;
      await fs.writeFile(filePath, JSON.stringify(data), "utf8");
      return data;
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts) {
        const backoff = Math.min(20000, 500 * 2 ** (attempt - 1));
        const jitter = Math.floor(Math.random() * 300);
        await sleep(backoff + jitter);
      }
    }
  }

  throw new Error(`Failed to fetch ${url} after ${maxAttempts} attempts: ${String(lastError)}`);
}

async function downloadSprite(url: string, id: number, refresh: boolean): Promise<string> {
  const localFile = path.join(SPRITES_DIR, `${id}.png`);
  const publicPath = `/sprites/artwork/${id}.png`;

  if (!refresh) {
    try {
      await fs.access(localFile);
      return publicPath;
    } catch {
      // Not cached yet
    }
  }

  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      const res = await fetch(url);
      if (!res.ok) {
        if (attempt < 4) {
          await sleep(500 * attempt);
          continue;
        }
        return url;
      }
      const buffer = Buffer.from(await res.arrayBuffer());
      await fs.writeFile(localFile, buffer);
      return publicPath;
    } catch {
      if (attempt < 4) await sleep(500 * attempt);
    }
  }
  return url;
}

async function runWithConcurrency<T, R>(
  items: readonly T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;

  async function next(): Promise<void> {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index], index);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => next());
  await Promise.all(workers);
  return results;
}

function humanizeSlug(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function parseGeneration(name: string): number {
  const map: Record<string, number> = {
    "generation-i": 1,
    "generation-ii": 2,
    "generation-iii": 3,
    "generation-iv": 4,
    "generation-v": 5,
    "generation-vi": 6,
    "generation-vii": 7,
    "generation-viii": 8,
    "generation-ix": 9,
  };
  return map[name] ?? 1;
}

function humanizeGrowthRate(slug: string): string {
  const map: Record<string, string> = {
    slow: "Slow",
    medium: "Medium Fast",
    fast: "Fast",
    "medium-slow": "Medium Slow",
    "fast-then-very-slow": "Erratic",
    "slow-then-very-fast": "Fluctuating",
  };
  return map[slug] ?? humanizeSlug(slug);
}

function cleanFlavorText(raw: string): string {
  return raw
    .replace(/\u00ad\n?/g, "")
    .replace(/[\f\n\r]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/POK[eéÉ]MON/g, "Pokémon")
    .trim();
}

function extractIdFromUrl(url: string): number {
  const match = url.match(/\/(\d+)\/?$/);
  return match ? Number.parseInt(match[1], 10) : 0;
}

interface RawTypeResponse {
  name: string;
  damage_relations: {
    double_damage_to: { name: string }[];
    half_damage_to: { name: string }[];
    no_damage_to: { name: string }[];
  };
}

interface RawSpeciesListResponse {
  count: number;
}

interface RawSpeciesResponse {
  id: number;
  name: string;
  capture_rate: number;
  base_happiness: number | null;
  generation: { name: string };
  growth_rate: { name: string };
  evolution_chain: { url: string };
  names: { language: { name: string }; name: string }[];
  genera: { language: { name: string }; genus: string }[];
  flavor_text_entries: { language: { name: string }; flavor_text: string }[];
  varieties: { is_default: boolean; pokemon: { name: string; url: string } }[];
}

interface RawPokemonResponse {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number | null;
  types: { slot: number; type: { name: string } }[];
  abilities: { slot: number; is_hidden: boolean; ability: { name: string } }[];
  stats: { base_stat: number; effort: number; stat: { name: string } }[];
  sprites: {
    front_default: string | null;
    other?: {
      "official-artwork"?: { front_default: string | null };
      home?: { front_default: string | null };
    };
  };
}

interface RawEvolutionDetail {
  trigger: { name: string } | null;
  min_level: number | null;
  item: { name: string } | null;
  held_item: { name: string } | null;
  min_happiness: number | null;
  min_affection: number | null;
  min_beauty: number | null;
  time_of_day: string;
  known_move: { name: string } | null;
  known_move_type: { name: string } | null;
  location: { name: string } | null;
  gender: number | null;
  needs_overworld_rain: boolean;
  turn_upside_down: boolean;
  relative_physical_stats: number | null;
  party_species: { name: string } | null;
  party_type: { name: string } | null;
  trade_species: { name: string } | null;
}

interface RawChainLink {
  species: { name: string; url: string };
  evolution_details: RawEvolutionDetail[];
  evolves_to: RawChainLink[];
}

interface RawEvolutionChainResponse {
  id: number;
  chain: RawChainLink;
}

const STAT_LABELS: Record<string, { key: keyof StatValues; label: string }> = {
  hp: { key: "hp", label: "HP" },
  attack: { key: "attack", label: "Attack" },
  defense: { key: "defense", label: "Defense" },
  "special-attack": { key: "specialAttack", label: "Special Attack" },
  "special-defense": { key: "specialDefense", label: "Special Defense" },
  speed: { key: "speed", label: "Speed" },
};

function formatEvolutionDetail(detail: RawEvolutionDetail): EvolutionDetailLabel {
  const trigger = detail.trigger?.name ?? "level-up";
  const parts: string[] = [];

  if (trigger === "level-up") {
    if (detail.min_level !== null) {
      parts.push(`Lv. ${detail.min_level}`);
    } else if (detail.min_happiness !== null) {
      parts.push("High Friendship");
    } else if (detail.min_affection !== null) {
      parts.push("High Affection");
    } else if (detail.min_beauty !== null) {
      parts.push("High Beauty");
    } else if (!detail.known_move && !detail.known_move_type && !detail.location && !detail.held_item) {
      parts.push("Level up");
    }
  } else if (trigger === "use-item" && detail.item) {
    parts.push(humanizeSlug(detail.item.name));
  } else if (trigger === "trade") {
    if (detail.trade_species) {
      parts.push(`Trade for ${humanizeSlug(detail.trade_species.name)}`);
    } else {
      parts.push("Trade");
    }
  } else if (trigger === "shed") {
    parts.push("Lv. 20 (Empty party slot + Poké Ball)");
  } else if (trigger === "spin") {
    parts.push("Spin holding Sweet");
  } else if (trigger === "tower-of-darkness") {
    parts.push("Tower of Darkness");
  } else if (trigger === "tower-of-waters") {
    parts.push("Tower of Waters");
  } else if (trigger === "three-critical-hits") {
    parts.push("3 Critical Hits in 1 battle");
  } else if (trigger === "take-damage") {
    parts.push("Take 49+ damage & walk under arch");
  } else {
    parts.push(humanizeSlug(trigger));
  }

  if (detail.held_item && trigger !== "use-item") {
    parts.push(`holding ${humanizeSlug(detail.held_item.name)}`);
  }
  if (detail.known_move) {
    parts.push(`knowing ${humanizeSlug(detail.known_move.name)}`);
  }
  if (detail.known_move_type) {
    parts.push(`knowing ${humanizeSlug(detail.known_move_type.name)} move`);
  }
  if (detail.location) {
    parts.push(`at ${humanizeSlug(detail.location.name)}`);
  }
  if (detail.time_of_day) {
    parts.push(`(${humanizeSlug(detail.time_of_day)})`);
  }
  if (detail.gender === 1) {
    parts.push("(Female)");
  } else if (detail.gender === 2) {
    parts.push("(Male)");
  }
  if (detail.needs_overworld_rain) {
    parts.push("(Rain)");
  }
  if (detail.turn_upside_down) {
    parts.push("(Upside Down)");
  }
  if (detail.relative_physical_stats === 1) {
    parts.push("(Atk > Def)");
  } else if (detail.relative_physical_stats === -1) {
    parts.push("(Atk < Def)");
  } else if (detail.relative_physical_stats === 0) {
    parts.push("(Atk = Def)");
  }
  if (detail.party_species) {
    parts.push(`with ${humanizeSlug(detail.party_species.name)} in party`);
  }
  if (detail.party_type) {
    parts.push(`with ${humanizeSlug(detail.party_type.name)} type in party`);
  }

  return {
    label: parts.join(" ").trim() || humanizeSlug(trigger),
    trigger,
  };
}

function computeWeaknesses(
  types: readonly PokemonType[],
  chart: TypeChart
): PokemonType[] {
  return POKEMON_TYPES.filter((atk) => {
    let mult = 1;
    for (const def of types) {
      mult *= chart[atk][def];
    }
    return mult > 1;
  });
}

async function main(): Promise<void> {
  const opts = parseCliArgs(process.argv.slice(2));
  await fs.mkdir(CACHE_DIR, { recursive: true });
  await fs.mkdir(DATA_DIR, { recursive: true });
  if (opts.downloadSprites) {
    await fs.mkdir(SPRITES_DIR, { recursive: true });
  }

  console.log("Fetching 18-type damage chart...");
  const typeChart = {} as TypeChart;
  for (const atk of POKEMON_TYPES) {
    typeChart[atk] = {} as Record<PokemonType, number>;
    for (const def of POKEMON_TYPES) {
      typeChart[atk][def] = 1;
    }
  }

  await runWithConcurrency(POKEMON_TYPES, opts.concurrency, async (typeName) => {
    const raw = await fetchJson<RawTypeResponse>(
      `${POKEAPI_BASE}/type/${typeName}`,
      opts.refresh
    );
    const typeSet = new Set<string>(POKEMON_TYPES);
    for (const t of raw.damage_relations.double_damage_to) {
      if (typeSet.has(t.name)) typeChart[typeName][t.name as PokemonType] = 2;
    }
    for (const t of raw.damage_relations.half_damage_to) {
      if (typeSet.has(t.name)) typeChart[typeName][t.name as PokemonType] = 0.5;
    }
    for (const t of raw.damage_relations.no_damage_to) {
      if (typeSet.has(t.name)) typeChart[typeName][t.name as PokemonType] = 0;
    }
  });

  const speciesList = await fetchJson<RawSpeciesListResponse>(
    `${POKEAPI_BASE}/pokemon-species?limit=0`,
    opts.refresh
  );
  const maxId = opts.maxId ? Math.min(opts.maxId, speciesList.count) : speciesList.count;
  const ids = Array.from({ length: maxId }, (_, i) => i + 1);
  console.log(`Seeding ${maxId} Pokémon species (concurrency=${opts.concurrency})...`);

  const speciesMap = new Map<number, RawSpeciesResponse>();
  const pokemonMap = new Map<number, RawPokemonResponse>();
  const spriteMap = new Map<number, string>();
  const chainIds = new Set<number>();

  await runWithConcurrency(ids, opts.concurrency, async (id) => {
    const species = await fetchJson<RawSpeciesResponse>(
      `${POKEAPI_BASE}/pokemon-species/${id}`,
      opts.refresh
    );
    const defaultVarietyUrl =
      species.varieties.find((v) => v.is_default)?.pokemon.url ??
      `${POKEAPI_BASE}/pokemon/${id}`;
    const pokemon = await fetchJson<RawPokemonResponse>(defaultVarietyUrl, opts.refresh);

    const rawSprite =
      pokemon.sprites.other?.["official-artwork"]?.front_default ??
      pokemon.sprites.other?.home?.front_default ??
      pokemon.sprites.front_default;

    if (!rawSprite) {
      throw new Error(`Missing sprite for #${id} (${species.name})`);
    }

    const spriteUrl = opts.downloadSprites
      ? await downloadSprite(rawSprite, id, opts.refresh)
      : rawSprite;

    speciesMap.set(id, species);
    pokemonMap.set(id, pokemon);
    spriteMap.set(id, spriteUrl);

    const chainId = extractIdFromUrl(species.evolution_chain.url);
    if (chainId > 0) chainIds.add(chainId);

    if (id % 100 === 0 || id === maxId) {
      console.log(`  fetched ${id}/${maxId}`);
    }
  });

  console.log(`Fetching ${chainIds.size} evolution chains...`);
  const chainMap = new Map<number, RawEvolutionChainResponse>();
  await runWithConcurrency(Array.from(chainIds), opts.concurrency, async (chainId) => {
    const chain = await fetchJson<RawEvolutionChainResponse>(
      `${POKEAPI_BASE}/evolution-chain/${chainId}`,
      opts.refresh
    );
    chainMap.set(chainId, chain);
  });

  function buildEvolutionNode(
    link: RawChainLink,
    visited: Set<number>
  ): EvolutionNode | null {
    const dexNumber = extractIdFromUrl(link.species.url);
    if (dexNumber <= 0 || visited.has(dexNumber) || !speciesMap.has(dexNumber)) {
      return null;
    }

    const nextVisited = new Set(visited);
    nextVisited.add(dexNumber);

    const species = speciesMap.get(dexNumber)!;
    const displayName =
      species.names.find((n) => n.language.name === "en")?.name ??
      humanizeSlug(species.name);

    const seenLabels = new Set<string>();
    const conditions: EvolutionDetailLabel[] = [];
    for (const detail of link.evolution_details) {
      const formatted = formatEvolutionDetail(detail);
      if (!seenLabels.has(formatted.label)) {
        seenLabels.add(formatted.label);
        conditions.push(formatted);
      }
    }

    const evolvesTo = link.evolves_to
      .map((child) => buildEvolutionNode(child, nextVisited))
      .filter((node): node is EvolutionNode => node !== null);

    return {
      dexNumber,
      slug: species.name,
      name: displayName,
      spriteUrl: spriteMap.get(dexNumber)!,
      conditions,
      evolvesTo,
    };
  }

  const entries: PokemonEntry[] = ids.map((id) => {
    const species = speciesMap.get(id)!;
    const pokemon = pokemonMap.get(id)!;
    const spriteUrl = spriteMap.get(id)!;

    const displayName =
      species.names.find((n) => n.language.name === "en")?.name ??
      humanizeSlug(species.name);
    const genus =
      species.genera.find((g) => g.language.name === "en")?.genus ?? "";

    const englishFlavors = species.flavor_text_entries.filter(
      (f) => f.language.name === "en"
    );
    const rawFlavor =
      englishFlavors[englishFlavors.length - 1]?.flavor_text ?? "";
    const flavorText = cleanFlavorText(rawFlavor);

    const sortedTypes = [...pokemon.types]
      .sort((a, b) => a.slot - b.slot)
      .map((t) => t.type.name as PokemonType);
    const types = (
      sortedTypes.length >= 2
        ? [sortedTypes[0], sortedTypes[1]]
        : [sortedTypes[0]]
    ) as [PokemonType] | [PokemonType, PokemonType];

    const seenAbilities = new Set<string>();
    const abilities: { name: string; isHidden: boolean; slot: number }[] = [];
    for (const item of [...pokemon.abilities].sort((a, b) => a.slot - b.slot)) {
      const name = humanizeSlug(item.ability.name);
      if (!seenAbilities.has(name)) {
        seenAbilities.add(name);
        abilities.push({
          name,
          isHidden: item.is_hidden,
          slot: item.slot,
        });
      }
    }

    const baseStats: StatValues = {
      hp: 0,
      attack: 0,
      defense: 0,
      specialAttack: 0,
      specialDefense: 0,
      speed: 0,
    };
    const evParts: string[] = [];
    for (const stat of pokemon.stats) {
      const mapped = STAT_LABELS[stat.stat.name];
      if (!mapped) continue;
      baseStats[mapped.key] = stat.base_stat;
      if (stat.effort > 0) {
        evParts.push(`${stat.effort} ${mapped.label}`);
      }
    }

    const chainId = extractIdFromUrl(species.evolution_chain.url);
    const rawChain = chainMap.get(chainId);
    const builtChain = rawChain
      ? buildEvolutionNode(rawChain.chain, new Set<number>())
      : null;

    const evolutionChain: EvolutionNode = builtChain ?? {
      dexNumber: id,
      slug: species.name,
      name: displayName,
      spriteUrl,
      conditions: [],
      evolvesTo: [],
    };

    return {
      id,
      slug: species.name,
      name: displayName,
      generation: parseGeneration(species.generation.name),
      types,
      heightMeters: pokemon.height / 10,
      weightKg: pokemon.weight / 10,
      genus,
      flavorText,
      abilities,
      training: {
        evYield: evParts.length > 0 ? evParts.join(", ") : "None",
        catchRate: species.capture_rate,
        baseFriendship: species.base_happiness ?? null,
        baseExp: pokemon.base_experience ?? null,
        growthRate: humanizeGrowthRate(species.growth_rate.name),
      },
      baseStats,
      weaknesses: computeWeaknesses(types, typeChart),
      spriteUrl,
      evolutionChainId: chainId,
      evolutionChain,
    };
  });

  // Integrity validation
  for (const entry of entries) {
    if (!entry.name || !entry.spriteUrl || entry.types.length === 0) {
      throw new Error(`Invalid entry for #${entry.id}`);
    }
    if (/[\f\n\r\u00ad]/.test(entry.flavorText)) {
      throw new Error(`Unclean flavorText for #${entry.id}: ${entry.flavorText}`);
    }
  }

  await fs.writeFile(
    path.join(DATA_DIR, "type-chart.json"),
    JSON.stringify(typeChart, null, 2),
    "utf8"
  );
  await fs.writeFile(
    path.join(DATA_DIR, "pokedex.json"),
    JSON.stringify(entries),
    "utf8"
  );

  console.log(`Done! Wrote ${entries.length} Pokémon to src/data/pokedex.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
