import "dotenv/config";
import { randomUUID } from "crypto";
import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  account,
  cards,
  listings,
  sellerProfiles,
  sets,
  user,
} from "@/db/schema";

const DEMO_PASSWORD = "AtelierAdmin1!";

async function upsertUser(opts: { email: string; name: string; role: string }) {
  const [existing] = await db.select().from(user).where(eq(user.email, opts.email)).limit(1);
  if (existing) return existing;
  const id = randomUUID();
  const [created] = await db
    .insert(user)
    .values({
      id,
      email: opts.email,
      name: opts.name,
      emailVerified: true,
      role: opts.role,
    })
    .returning();
  await db.insert(account).values({
    id: randomUUID(),
    issuer: "local:credential",
    accountId: id,
    providerId: "credential",
    userId: id,
    password: await hashPassword(DEMO_PASSWORD),
  });
  return created!;
}

async function main() {
  const admin = await upsertUser({
    email: "admin@strpd.local",
    name: "STRPD Atelier",
    role: "admin",
  });
  const sellerUser = await upsertUser({
    email: "seller@strpd.local",
    name: "Maison Card",
    role: "seller",
  });
  await upsertUser({
    email: "buyer@strpd.local",
    name: "Collector",
    role: "buyer",
  });

  let [seller] = await db
    .select()
    .from(sellerProfiles)
    .where(eq(sellerProfiles.userId, sellerUser.id))
    .limit(1);
  if (!seller) {
    [seller] = await db
      .insert(sellerProfiles)
      .values({
        id: randomUUID(),
        userId: sellerUser.id,
        displayName: "Maison Card",
        phone: "0900000000",
        bankName: "Vietcombank",
        bankAccount: "0123456789",
        bankHolder: "MAISON CARD",
        status: "approved",
      })
      .returning();
  }

  await db
    .insert(sets)
    .values([
      { id: "sv8", tcgId: "sv8", name: "Surging Sparks", series: "Scarlet & Violet", releaseDate: "2024/11/08" },
      { id: "sv3pt5", tcgId: "sv3pt5", name: "151", series: "Scarlet & Violet", releaseDate: "2023/09/22" },
    ])
    .onConflictDoNothing();

  await db
    .insert(cards)
    .values([
      {
        id: "sv3pt5-199",
        tcgId: "sv3pt5-199",
        setId: "sv3pt5",
        name: "Charizard ex",
        number: "199",
        rarity: "Special Illustration Rare",
        artist: "Akira Egawa",
        imageSmall: "https://images.pokemontcg.io/sv3pt5/199.png",
        imageLarge: "https://images.pokemontcg.io/sv3pt5/199_hires.png",
        searchText: "charizard ex 199 151",
      },
      {
        id: "sv3pt5-151",
        tcgId: "sv3pt5-151",
        setId: "sv3pt5",
        name: "Mew ex",
        number: "151",
        rarity: "Ultra Rare",
        artist: "aky CG Works",
        imageSmall: "https://images.pokemontcg.io/sv3pt5/151.png",
        imageLarge: "https://images.pokemontcg.io/sv3pt5/151_hires.png",
        searchText: "mew ex 151 151",
      },
      {
        id: "sv8-238",
        tcgId: "sv8-238",
        setId: "sv8",
        name: "Pikachu ex",
        number: "238",
        rarity: "Special Illustration Rare",
        artist: "akio",
        imageSmall: "https://images.pokemontcg.io/sv8/238.png",
        imageLarge: "https://images.pokemontcg.io/sv8/238_hires.png",
        searchText: "pikachu ex 238 surging sparks",
      },
      {
        id: "sv8-161",
        tcgId: "sv8-161",
        setId: "sv8",
        name: "Latias ex",
        number: "161",
        rarity: "Ultra Rare",
        artist: "5ban Graphics",
        imageSmall: "https://images.pokemontcg.io/sv8/161.png",
        imageLarge: "https://images.pokemontcg.io/sv8/161_hires.png",
        searchText: "latias ex 161 surging sparks",
      },
      {
        id: "sv3pt5-4",
        tcgId: "sv3pt5-4",
        setId: "sv3pt5",
        name: "Charmander",
        number: "4",
        rarity: "Common",
        artist: "GIDORA",
        imageSmall: "https://images.pokemontcg.io/sv3pt5/4.png",
        imageLarge: "https://images.pokemontcg.io/sv3pt5/4_hires.png",
        searchText: "charmander 4 151",
      },
      {
        id: "sv3pt5-25",
        tcgId: "sv3pt5-25",
        setId: "sv3pt5",
        name: "Pikachu",
        number: "25",
        rarity: "Common",
        artist: "Kouki Saitou",
        imageSmall: "https://images.pokemontcg.io/sv3pt5/25.png",
        imageLarge: "https://images.pokemontcg.io/sv3pt5/25_hires.png",
        searchText: "pikachu 25 151",
      },
    ])
    .onConflictDoNothing();

  const existingListings = await db.select().from(listings).limit(1);
  if (existingListings.length === 0 && seller) {
    await db.insert(listings).values([
      { id: randomUUID(), sellerId: seller.id, cardId: "sv3pt5-199", language: "JP", finish: "holo", condition: "NM", gradeCompany: "PSA", gradeScore: "10", priceVnd: 28500000, quantity: 1, status: "active" },
      { id: randomUUID(), sellerId: seller.id, cardId: "sv3pt5-199", language: "EN", finish: "holo", condition: "NM", priceVnd: 9200000, quantity: 1, status: "active" },
      { id: randomUUID(), sellerId: seller.id, cardId: "sv8-238", language: "JP", finish: "holo", condition: "NM", priceVnd: 12500000, quantity: 1, status: "active" },
      { id: randomUUID(), sellerId: seller.id, cardId: "sv3pt5-151", language: "EN", finish: "holo", condition: "LP", priceVnd: 2100000, quantity: 2, status: "active" },
      { id: randomUUID(), sellerId: seller.id, cardId: "sv8-161", language: "EN", finish: "holo", condition: "NM", priceVnd: 1800000, quantity: 1, status: "active" },
      { id: randomUUID(), sellerId: seller.id, cardId: "sv3pt5-4", language: "JP", finish: "normal", condition: "NM", priceVnd: 220000, quantity: 4, status: "active" },
      { id: randomUUID(), sellerId: seller.id, cardId: "sv3pt5-25", language: "EN", finish: "normal", condition: "NM", priceVnd: 180000, quantity: 6, status: "active" },
    ]);
  }

  console.log("Seeded STRPD atelier.");
  console.log(`Admin ${admin.email} / ${DEMO_PASSWORD}`);
  console.log(`Seller ${sellerUser.email} / ${DEMO_PASSWORD}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .then(() => process.exit(0));
