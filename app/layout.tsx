import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  weight: ["400", "500", "600", "700", "900"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Calculadora Donatte | Precios y Stock",
  description: "Calculadora de precios para emprendedores, control de stock y generador de presupuestos.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Donatte App",
  },
};

export const viewport = {
  themeColor: "#ff5983",
};

import { Providers } from "@/components/Providers";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={poppins.variable}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
