"use client";

import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import {
  ConnectWallet,
  Wallet,
} from "@coinbase/onchainkit/wallet";
import { Header } from "@/components/Header";
import { LanternPreview, LanternGallery } from "@/components/LanternPreview";
import { MintButton } from "@/components/MintButton";
import { CampaignStats } from "@/components/CampaignStats";
import { MINT_PRICE } from "@/config/networks";

export default function Home() {
  const { isConnected, address } = useAccount();
  const [previewId, setPreviewId] = useState(1);
  const [mintSuccess, setMintSuccess] = useState(false);
  const [lastMintedId, setLastMintedId] = useState<number | null>(null);

  // Rotate preview lantern every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setPreviewId((prev) => (prev % 100) + 1);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleMintSuccess = (txHash: string) => {
    setMintSuccess(true);
    // In a real app, we'd parse the transaction receipt to get the token ID
    setLastMintedId(previewId);
    setTimeout(() => setMintSuccess(false), 5000);
  };

  return (
    <main className="min-h-screen">
      <Header />

      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        {/* Gradient background */}
        <div className="absolute inset-0 bg-gradient-to-b from-lantern-orange/10 via-transparent to-transparent" />

        <div className="max-w-6xl mx-auto relative">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left: Content */}
            <div className="space-y-6">
              <h1 className="text-4xl md:text-5xl font-bold leading-tight">
                Light Up Lives with{" "}
                <span className="gradient-text">Solar Lanterns</span>
              </h1>
              <p className="text-xl text-gray-400">
                Each NFT funds a solar lantern for someone without electricity.
                Get a unique, generative artwork and make a real-world impact.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                {!isConnected ? (
                  <Wallet>
                    <ConnectWallet className="btn-primary">
                      Connect Wallet to Mint
                    </ConnectWallet>
                  </Wallet>
                ) : (
                  <div className="w-full max-w-xs">
                    <MintButton onSuccess={handleMintSuccess} />
                  </div>
                )}
              </div>

              {mintSuccess && (
                <div className="p-4 bg-green-900/30 border border-green-600 rounded-xl animate-pulse">
                  <p className="text-green-400 font-medium">
                    Lantern minted successfully!
                  </p>
                  <p className="text-sm text-gray-400 mt-1">
                    Thank you for bringing light to someone in need.
                  </p>
                </div>
              )}

              {/* Quick stats */}
              <div className="grid grid-cols-3 gap-4 pt-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-lantern-yellow">
                    {MINT_PRICE}
                  </div>
                  <div className="text-sm text-gray-500">ETH per lantern</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-lantern-orange">
                    100%
                  </div>
                  <div className="text-sm text-gray-500">Goes to lanterns</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-lantern-pink">
                    Unique
                  </div>
                  <div className="text-sm text-gray-500">Generative art</div>
                </div>
              </div>
            </div>

            {/* Right: Lantern Preview */}
            <div className="flex flex-col items-center gap-6">
              <LanternPreview
                tokenId={lastMintedId || previewId}
                size="lg"
                showTraits={true}
              />
              <p className="text-sm text-gray-500">
                Preview of lantern #{lastMintedId || previewId}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 border-t border-gray-800">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            <CampaignStats />

            <div className="card">
              <h3 className="text-lg font-semibold mb-4">How It Works</h3>
              <ol className="space-y-4">
                <li className="flex gap-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-lantern-yellow/20 text-lantern-yellow flex items-center justify-center font-bold">
                    1
                  </span>
                  <div>
                    <p className="font-medium">Connect your wallet</p>
                    <p className="text-sm text-gray-400">
                      Use Coinbase Wallet or any compatible wallet
                    </p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-lantern-orange/20 text-lantern-orange flex items-center justify-center font-bold">
                    2
                  </span>
                  <div>
                    <p className="font-medium">Mint your lantern NFT</p>
                    <p className="text-sm text-gray-400">
                      Each lantern is unique with generative art
                    </p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-lantern-pink/20 text-lantern-pink flex items-center justify-center font-bold">
                    3
                  </span>
                  <div>
                    <p className="font-medium">Fund a real solar lantern</p>
                    <p className="text-sm text-gray-400">
                      100% of proceeds go to purchasing and distributing
                      lanterns
                    </p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-lantern-purple/20 text-lantern-purple flex items-center justify-center font-bold">
                    4
                  </span>
                  <div>
                    <p className="font-medium">Coming soon: Meet your match</p>
                    <p className="text-sm text-gray-400">
                      Learn about the person who received your lantern
                    </p>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Preview */}
      <section className="py-16 px-4 border-t border-gray-800 bg-gray-900/30">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold mb-8 text-center">
            Example Lanterns
          </h2>
          <LanternGallery startId={1} count={8} />
          <p className="text-center text-gray-500 mt-6">
            Each lantern is procedurally generated with unique colors, patterns,
            and decorations
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-gray-800">
        <div className="max-w-6xl mx-auto text-center text-gray-500 text-sm">
          <p>Solar Lantern Fund - Bringing light to those who need it most</p>
          <p className="mt-2">Built on Base with OnchainKit</p>
        </div>
      </footer>
    </main>
  );
}
