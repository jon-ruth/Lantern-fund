"use client";

import Link from "next/link";
import { useAccount } from "wagmi";
import { WalletConnect } from "./WalletConnect";
import { isAdmin } from "@/config/networks";

export function Header() {
  const { address } = useAccount();
  const showAdminLink = isAdmin(address);

  return (
    <header className="border-b border-gray-800 bg-black/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <span className="text-2xl">🏮</span>
          <span className="font-bold text-xl gradient-text">
            Solar Lantern Fund
          </span>
        </Link>

        <nav className="flex items-center gap-6">
          {showAdminLink && (
            <Link
              href="/admin"
              className="text-gray-400 hover:text-white transition-colors text-sm"
            >
              Admin
            </Link>
          )}
          <WalletConnect />
        </nav>
      </div>
    </header>
  );
}
