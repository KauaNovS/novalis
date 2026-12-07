import type { Metadata } from "next";
import "./globals.css";
import "./design-system.css";
import { Providers } from "./providers";
import RouteGuard from "@/components/layout/RouteGuard";

export const metadata: Metadata = {
  title: "Plataforma Imobiliária Inteligente",
  description: "Gestão inteligente de empreendimentos imobiliários",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="font-sans">
        <Providers>
          <RouteGuard>{children}</RouteGuard>
        </Providers>
      </body>
    </html>
  );
}
