import type { Metadata } from "next";
import "./globals.css";
import "katex/dist/katex.min.css";
import { StoreProvider } from "@/lib/store";
import AppWrapper from "@/components/AppWrapper";

export const metadata: Metadata = {
  title: "SimplifAI - Study Platform",
  description: "Your intelligent study companion",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className="antialiased h-screen overflow-hidden"
        style={{ backgroundColor: "#0a0a0f" }}
      >
        <StoreProvider>
          <AppWrapper>{children}</AppWrapper>
        </StoreProvider>
      </body>
    </html>
  );
}