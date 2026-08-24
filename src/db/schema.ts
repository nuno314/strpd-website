import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: text("role").notNull().default("buyer"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [index("session_user_id_idx").on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    issuer: text("issuer").notNull().default("local:credential"),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("account_user_id_idx").on(t.userId),
    uniqueIndex("account_issuer_account_id_uidx").on(t.issuer, t.accountId),
  ],
);

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const sellerProfiles = pgTable(
  "seller_profiles",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .unique()
      .references(() => user.id, { onDelete: "cascade" }),
    displayName: text("display_name").notNull(),
    phone: text("phone"),
    bankName: text("bank_name"),
    bankAccount: text("bank_account"),
    bankHolder: text("bank_holder"),
    bio: text("bio"),
    status: text("status").notNull().default("pending"),
    commissionBps: integer("commission_bps").notNull().default(800),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("seller_status_idx").on(t.status)],
);

export const sets = pgTable("sets", {
  id: text("id").primaryKey(),
  tcgId: text("tcg_id").notNull().unique(),
  name: text("name").notNull(),
  series: text("series"),
  releaseDate: text("release_date"),
  imageUrl: text("image_url"),
});

export const cards = pgTable(
  "cards",
  {
    id: text("id").primaryKey(),
    tcgId: text("tcg_id").notNull().unique(),
    setId: text("set_id")
      .notNull()
      .references(() => sets.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    number: text("number").notNull(),
    rarity: text("rarity"),
    artist: text("artist"),
    supertype: text("supertype"),
    imageSmall: text("image_small"),
    imageLarge: text("image_large"),
    searchText: text("search_text").notNull(),
  },
  (t) => [
    index("cards_set_id_idx").on(t.setId),
    index("cards_name_idx").on(t.name),
    index("cards_search_idx").on(t.searchText),
  ],
);

export const listings = pgTable(
  "listings",
  {
    id: text("id").primaryKey(),
    sellerId: text("seller_id")
      .notNull()
      .references(() => sellerProfiles.id, { onDelete: "cascade" }),
    cardId: text("card_id")
      .notNull()
      .references(() => cards.id, { onDelete: "cascade" }),
    language: text("language").notNull().default("EN"),
    finish: text("finish").notNull().default("normal"),
    condition: text("condition").notNull().default("NM"),
    gradeCompany: text("grade_company"),
    gradeScore: text("grade_score"),
    priceVnd: integer("price_vnd").notNull(),
    quantity: integer("quantity").notNull().default(1),
    status: text("status").notNull().default("active"),
    notes: text("notes"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("listings_card_status_idx").on(t.cardId, t.status),
    index("listings_seller_idx").on(t.sellerId),
    index("listings_price_idx").on(t.priceVnd),
  ],
);

export const listingImages = pgTable("listing_images", {
  id: text("id").primaryKey(),
  listingId: text("listing_id")
    .notNull()
    .references(() => listings.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const carts = pgTable("carts", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const cartItems = pgTable(
  "cart_items",
  {
    id: text("id").primaryKey(),
    cartId: text("cart_id")
      .notNull()
      .references(() => carts.id, { onDelete: "cascade" }),
    listingId: text("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull().default(1),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("cart_items_unique").on(t.cartId, t.listingId)],
);

export const addresses = pgTable(
  "addresses",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    fullName: text("full_name").notNull(),
    phone: text("phone").notNull(),
    line1: text("line_1").notNull(),
    line2: text("line_2"),
    ward: text("ward"),
    district: text("district"),
    city: text("city").notNull(),
    country: text("country").notNull().default("VN"),
    postalCode: text("postal_code"),
    isDefault: boolean("is_default").notNull().default(false),
  },
  (t) => [index("addresses_user_idx").on(t.userId)],
);

export const payments = pgTable(
  "payments",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id),
    provider: text("provider").notNull(),
    status: text("status").notNull().default("pending"),
    amountVnd: integer("amount_vnd").notNull(),
    currency: text("currency").notNull().default("VND"),
    externalId: text("external_id").unique(),
    payload: jsonb("payload").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("payments_user_idx").on(t.userId), index("payments_status_idx").on(t.status)],
);

export const orders = pgTable(
  "orders",
  {
    id: text("id").primaryKey(),
    buyerId: text("buyer_id")
      .notNull()
      .references(() => user.id),
    sellerId: text("seller_id")
      .notNull()
      .references(() => sellerProfiles.id),
    paymentId: text("payment_id").references(() => payments.id),
    status: text("status").notNull().default("pending_payment"),
    currency: text("currency").notNull().default("VND"),
    subtotalVnd: integer("subtotal_vnd").notNull(),
    shippingFeeVnd: integer("shipping_fee_vnd").notNull().default(0),
    commissionVnd: integer("commission_vnd").notNull().default(0),
    totalVnd: integer("total_vnd").notNull(),
    shippingSnapshot: jsonb("shipping_snapshot").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("orders_buyer_idx").on(t.buyerId),
    index("orders_seller_idx").on(t.sellerId),
    index("orders_payment_idx").on(t.paymentId),
    index("orders_status_idx").on(t.status),
  ],
);

export const orderItems = pgTable("order_items", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  listingId: text("listing_id").references(() => listings.id),
  cardId: text("card_id").notNull(),
  title: text("title").notNull(),
  language: text("language").notNull(),
  finish: text("finish").notNull(),
  condition: text("condition").notNull(),
  gradeLabel: text("grade_label"),
  quantity: integer("quantity").notNull(),
  unitPriceVnd: integer("unit_price_vnd").notNull(),
  imageUrl: text("image_url"),
});

export const inventoryReservations = pgTable(
  "inventory_reservations",
  {
    id: text("id").primaryKey(),
    listingId: text("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    paymentId: text("payment_id").references(() => payments.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull(),
    status: text("status").notNull().default("held"),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("reservations_listing_idx").on(t.listingId, t.status)],
);

export const shipments = pgTable("shipments", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .unique()
    .references(() => orders.id, { onDelete: "cascade" }),
  carrier: text("carrier"),
  trackingNumber: text("tracking_number"),
  status: text("status").notNull().default("pending"),
  shippedAt: timestamp("shipped_at"),
  deliveredAt: timestamp("delivered_at"),
});

export const payouts = pgTable(
  "payouts",
  {
    id: text("id").primaryKey(),
    sellerId: text("seller_id")
      .notNull()
      .references(() => sellerProfiles.id),
    orderId: text("order_id").references(() => orders.id),
    amountVnd: integer("amount_vnd").notNull(),
    currency: text("currency").notNull().default("VND"),
    status: text("status").notNull().default("pending"),
    note: text("note"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    paidAt: timestamp("paid_at"),
  },
  (t) => [index("payouts_seller_idx").on(t.sellerId), index("payouts_status_idx").on(t.status)],
);

export const sellerReviews = pgTable("seller_reviews", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .unique()
    .references(() => orders.id),
  buyerId: text("buyer_id")
    .notNull()
    .references(() => user.id),
  sellerId: text("seller_id")
    .notNull()
    .references(() => sellerProfiles.id),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const userRelations = relations(user, ({ one, many }) => ({
  sellerProfile: one(sellerProfiles, {
    fields: [user.id],
    references: [sellerProfiles.userId],
  }),
  carts: many(carts),
  addresses: many(addresses),
}));

export const sellerRelations = relations(sellerProfiles, ({ one, many }) => ({
  user: one(user, { fields: [sellerProfiles.userId], references: [user.id] }),
  listings: many(listings),
  orders: many(orders),
}));

export const setRelations = relations(sets, ({ many }) => ({
  cards: many(cards),
}));

export const cardRelations = relations(cards, ({ one, many }) => ({
  set: one(sets, { fields: [cards.setId], references: [sets.id] }),
  listings: many(listings),
}));

export const listingRelations = relations(listings, ({ one, many }) => ({
  seller: one(sellerProfiles, {
    fields: [listings.sellerId],
    references: [sellerProfiles.id],
  }),
  card: one(cards, { fields: [listings.cardId], references: [cards.id] }),
  images: many(listingImages),
}));

export const listingImageRelations = relations(listingImages, ({ one }) => ({
  listing: one(listings, {
    fields: [listingImages.listingId],
    references: [listings.id],
  }),
}));

export const cartRelations = relations(carts, ({ one, many }) => ({
  user: one(user, { fields: [carts.userId], references: [user.id] }),
  items: many(cartItems),
}));

export const cartItemRelations = relations(cartItems, ({ one }) => ({
  cart: one(carts, { fields: [cartItems.cartId], references: [carts.id] }),
  listing: one(listings, {
    fields: [cartItems.listingId],
    references: [listings.id],
  }),
}));

export const orderRelations = relations(orders, ({ one, many }) => ({
  buyer: one(user, { fields: [orders.buyerId], references: [user.id] }),
  seller: one(sellerProfiles, {
    fields: [orders.sellerId],
    references: [sellerProfiles.id],
  }),
  payment: one(payments, { fields: [orders.paymentId], references: [payments.id] }),
  items: many(orderItems),
  shipment: one(shipments, { fields: [orders.id], references: [shipments.orderId] }),
}));

export const orderItemRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
}));
