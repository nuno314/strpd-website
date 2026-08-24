import { db } from "@/db";
import { cards, sets } from "@/db/schema";
import { eq } from "drizzle-orm";

type TcgCard = {
  id: string;
  name: string;
  number: string;
  rarity?: string;
  artist?: string;
  supertype?: string;
  images?: { small?: string; large?: string };
  set: { id: string; name: string; series?: string; releaseDate?: string; images?: { logo?: string; symbol?: string } };
};

export async function syncSetFromApi(setId: string) {
  const headers: Record<string, string> = {};
  if (process.env.POKEMONTCG_API_KEY) {
    headers["X-Api-Key"] = process.env.POKEMONTCG_API_KEY;
  }

  const pageSize = 50;
  let page = 1;
  let imported = 0;

  while (true) {
    const url = `https://api.pokemontcg.io/v2/cards?q=set.id:${encodeURIComponent(setId)}&page=${page}&pageSize=${pageSize}`;
    const res = await fetch(url, { headers, next: { revalidate: 0 } });
    if (!res.ok) {
      throw new Error(`Pokémon TCG API ${res.status}`);
    }
    const json = (await res.json()) as { data: TcgCard[]; totalCount: number };
    if (!json.data?.length) break;

    for (const card of json.data) {
      await db
        .insert(sets)
        .values({
          id: card.set.id,
          tcgId: card.set.id,
          name: card.set.name,
          series: card.set.series ?? null,
          releaseDate: card.set.releaseDate ?? null,
          imageUrl: card.set.images?.logo ?? card.set.images?.symbol ?? null,
        })
        .onConflictDoUpdate({
          target: sets.tcgId,
          set: {
            name: card.set.name,
            series: card.set.series ?? null,
            imageUrl: card.set.images?.logo ?? card.set.images?.symbol ?? null,
          },
        });

      const searchText = `${card.name} ${card.number} ${card.set.name} ${card.rarity ?? ""}`.toLowerCase();
      await db
        .insert(cards)
        .values({
          id: card.id,
          tcgId: card.id,
          setId: card.set.id,
          name: card.name,
          number: card.number,
          rarity: card.rarity ?? null,
          artist: card.artist ?? null,
          supertype: card.supertype ?? null,
          imageSmall: card.images?.small ?? null,
          imageLarge: card.images?.large ?? null,
          searchText,
        })
        .onConflictDoUpdate({
          target: cards.tcgId,
          set: {
            name: card.name,
            rarity: card.rarity ?? null,
            artist: card.artist ?? null,
            imageSmall: card.images?.small ?? null,
            imageLarge: card.images?.large ?? null,
            searchText,
          },
        });
      imported += 1;
    }

    if (json.data.length < pageSize) break;
    page += 1;
    if (page > 20) break;
  }

  const [set] = await db.select().from(sets).where(eq(sets.tcgId, setId)).limit(1);
  return { imported, set };
}
