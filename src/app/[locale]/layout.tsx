import { NextIntlClientProvider } from "next-intl";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { Header } from "@/components/storefront/header";
import { Footer } from "@/components/storefront/footer";
import { getSession } from "@/lib/session";
import { db } from "@/db";
import { cartItems, carts } from "@/db/schema";
import { eq } from "drizzle-orm";
import "../globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

export const dynamic = "force-dynamic";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  let session = null;
  try {
    session = await getSession();
  } catch {
    session = null;
  }
  let cartCount = 0;
  try {
    if (session?.user) {
      const [cart] = await db
        .select()
        .from(carts)
        .where(eq(carts.userId, session.user.id))
        .limit(1);
      if (cart) {
        const items = await db.select().from(cartItems).where(eq(cartItems.cartId, cart.id));
        cartCount = items.reduce((n, i) => n + i.quantity, 0);
      }
    }
  } catch {
    cartCount = 0;
  }

  return (
    <html
      lang={locale}
      className={`${geist.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-bg font-sans text-fg">
        <NextIntlClientProvider>
          <div className="flex min-h-full flex-col">
            <Header
              user={
                session?.user
                  ? { name: session.user.name, role: session.user.role ?? "buyer" }
                  : null
              }
              cartCount={cartCount}
            />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
