import {
  Geist,
  Geist_Mono,
  Inter,
  Merriweather,
  Playfair_Display,
  Rubik,
} from "next/font/google";

export const fontSans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const fontSecondary = Rubik({
  subsets: ["latin"],
  variable: "--font-secondary",
});

export const fontDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
});

export const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const merriweatherHeading = Merriweather({
  subsets: ["latin"],
  variable: "--font-heading",
});
