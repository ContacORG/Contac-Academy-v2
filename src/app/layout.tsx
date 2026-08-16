import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Contac Academy",
  description: "Área exclusiva de treinamentos e conteúdos para clientes Contac.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${montserrat.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "var(--surface)",
              color: "var(--foreground)",
              border: "1px solid var(--border)",
              borderRadius: "10px",
              fontFamily: "var(--font-sans)",
              fontSize: "14px",
            },
            classNames: {
              success: "!border-l-4 !border-l-[var(--success)]",
              error: "!border-l-4 !border-l-[var(--critical)]",
            },
          }}
        />
      </body>
    </html>
  );
}
