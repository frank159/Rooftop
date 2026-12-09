import type { Metadata } from "next";
import { Bebas_Neue, Arima, Bona_Nova_SC, Bilbo_Swash_Caps, Allison } from "next/font/google";
import { Ballet } from "@/app/font/ballet";
import "./globals.css";

const ballet = Ballet;

const bebasNeue = Bebas_Neue({
  variable: "--font-bebas-neue",
  subsets: ["latin"],
  weight: "400",
});

const arima = Arima({
  variable: "--font-arima",
  subsets: ["latin"],
});

const bonaNovaSC = Bona_Nova_SC({
  variable: "--font-bona-nova-sc",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const bilboSwashCaps = Bilbo_Swash_Caps({
  variable: "--font-bilbo-swash-caps",
  subsets: ["latin"],
  weight: "400",
});

const allison = Allison({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-allison',
});

export const metadata: Metadata = {
  title: "Zênite Rooftop | Gastronomia, coquetelaria e vista panorâmica",
  description: "Uma experiência sensorial única com gastronomia contemporânea, coquetelaria autoral e vista panorâmica.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${ballet.variable} ${bebasNeue.variable} ${arima.variable} ${bonaNovaSC.variable} ${bilboSwashCaps.variable} ${allison.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}