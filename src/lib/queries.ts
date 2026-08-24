import { and, asc, desc, eq, ilike, min, sql } from "drizzle-orm";
import { db } from "@/db";
import { cards, listings, sellerProfiles, sets } from "@/db/schema";

export async function getFeaturedCards() {
  try {
    return await db
      .select({
        id: cards.id,
        name: cards.name,
        number: cards.number,
        imageLarge: cards.imageLarge,
        setName: sets.name,
        minPrice: min(listings.priceVnd),
      })
      .from(cards)
      .innerJoin(sets, eq(sets.id, cards.setId))
      .leftJoin(listings, and(eq(listings.cardId, cards.id), eq(listings.status, "active")))
      .groupBy(cards.id, cards.name, cards.number, cards.imageLarge, sets.name)
      .orderBy(desc(sql`count(${listings.id})`), asc(min(listings.priceVnd)))
      .limit(6);
  } catch {
    return [];
  }
}

export async function searchCards(opts: {
  q?: string;
  setId?: string;
  language?: string;
  condition?: string;
  sort?: string;
}) {
  const filters = [];
  if (opts.q) filters.push(ilike(cards.searchText, `%${opts.q.toLowerCase()}%`));
  if (opts.setId) filters.push(eq(cards.setId, opts.setId));
  if (opts.language) filters.push(eq(listings.language, opts.language));
  if (opts.condition) filters.push(eq(listings.condition, opts.condition));

  const order =
    opts.sort === "price_desc"
      ? desc(min(listings.priceVnd))
      : opts.sort === "newest"
        ? desc(cards.id)
        : asc(min(listings.priceVnd));

  try {
    return await db
      .select({
        id: cards.id,
        name: cards.name,
        number: cards.number,
        imageLarge: cards.imageLarge,
        setName: sets.name,
        minPrice: min(listings.priceVnd),
      })
      .from(cards)
      .innerJoin(sets, eq(sets.id, cards.setId))
      .leftJoin(listings, eq(listings.cardId, cards.id))
      .where(filters.length ? and(...filters) : undefined)
      .groupBy(cards.id, cards.name, cards.number, cards.imageLarge, sets.name)
      .orderBy(order)
      .limit(48);
  } catch {
    return [];
  }
}

export async function getCardPage(id: string) {
  try {
    const [card] = await db
      .select({
        id: cards.id,
        name: cards.name,
        number: cards.number,
        rarity: cards.rarity,
        artist: cards.artist,
        imageLarge: cards.imageLarge,
        setName: sets.name,
        setId: sets.id,
      })
      .from(cards)
      .innerJoin(sets, eq(sets.id, cards.setId))
      .where(eq(cards.id, id))
      .limit(1);

    if (!card) return null;

    const book = await db
      .select({
        id: listings.id,
        language: listings.language,
        finish: listings.finish,
        condition: listings.condition,
        gradingCompany: listings.gradeCompany,
        grade: listings.gradeScore,
        priceVnd: listings.priceVnd,
        quantity: listings.quantity,
        sellerName: sellerProfiles.displayName,
      })
      .from(listings)
      .innerJoin(sellerProfiles, eq(sellerProfiles.id, listings.sellerId))
      .where(and(eq(listings.cardId, id), eq(listings.status, "active")))
      .orderBy(asc(listings.priceVnd));

    return { card, book };
  } catch {
    return null;
  }
}

export async function getSets() {
  try {
    return await db.select().from(sets).orderBy(asc(sets.name));
  } catch {
    return [];
  }
}
