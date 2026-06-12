import "@/styles/globals.css";

import { type Metadata } from "next";
import { Geist, Nunito } from "next/font/google";

export const metadata: Metadata = {
  title: "Clearwork",
  description: "For freelancers",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-nunito",
  display: "swap",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geist.variable} ${nunito.variable}`}>
      <body>{children}</body>
    </html>
  );
}
