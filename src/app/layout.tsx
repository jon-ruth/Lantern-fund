import type { Metadata } from "next";
import "./globals.css";
import "@coinbase/onchainkit/styles.css";
import { Web3Provider } from "@/providers/Web3Provider";

export const metadata: Metadata = {
  title: "Solar Lantern Fund | Light Up Lives with NFTs",
  description:
    "Purchase an NFT to fund a solar lantern for someone in need. Each unique lantern NFT directly contributes to bringing light to communities without electricity.",
  openGraph: {
    title: "Solar Lantern Fund",
    description: "Fund solar lanterns with NFTs on Base",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0a0a0a] antialiased">
        <Web3Provider>{children}</Web3Provider>
      </body>
    </html>
  );
}
