import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "STRPD — Atelier collectibles",
    template: "%s · STRPD",
  },
  description:
    "Sàn collectibles Pokémon TCG cao cấp. Tình trạng minh bạch, giao dịch chuẩn nhà đấu giá.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
