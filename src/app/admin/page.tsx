"use client";

import { useState } from "react";
import { useAccount, useReadContracts } from "wagmi";
import {
  Transaction,
  TransactionButton,
  TransactionStatus,
  TransactionStatusLabel,
} from "@coinbase/onchainkit/transaction";
import { Header } from "@/components/Header";
import { CampaignStats } from "@/components/CampaignStats";
import {
  isAdmin,
  getContractAddress,
  getChain,
  networkConfig,
  getNetwork,
  MINT_PRICE,
} from "@/config/networks";
import { SOLAR_LANTERN_ABI } from "@/lib/contract";
import { parseEther, formatEther } from "viem";

export default function AdminPage() {
  const { address, isConnected } = useAccount();
  const [newMaxSupply, setNewMaxSupply] = useState("100");
  const [newMintPrice, setNewMintPrice] = useState(MINT_PRICE);
  const [newRecipient, setNewRecipient] = useState("");

  const contractAddress = getContractAddress();
  const chain = getChain();
  const network = getNetwork();
  const { explorer } = networkConfig[network];

  const { data: contractData, refetch } = useReadContracts({
    contracts: contractAddress
      ? [
          {
            address: contractAddress,
            abi: SOLAR_LANTERN_ABI,
            functionName: "campaignActive",
            chainId: chain.id,
          },
          {
            address: contractAddress,
            abi: SOLAR_LANTERN_ABI,
            functionName: "fundRecipient",
            chainId: chain.id,
          },
          {
            address: contractAddress,
            abi: SOLAR_LANTERN_ABI,
            functionName: "mintPrice",
            chainId: chain.id,
          },
        ]
      : [],
  });

  const campaignActive = contractData?.[0]?.result as boolean | undefined;
  const fundRecipient = contractData?.[1]?.result as string | undefined;
  const currentMintPrice = contractData?.[2]?.result as bigint | undefined;

  // Check admin access
  if (!isConnected) {
    return (
      <main className="min-h-screen">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">Admin Panel</h1>
          <p className="text-gray-400">Please connect your wallet to continue.</p>
        </div>
      </main>
    );
  }

  if (!isAdmin(address)) {
    return (
      <main className="min-h-screen">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
          <p className="text-gray-400">
            Your wallet address is not authorized to access the admin panel.
          </p>
          <p className="text-sm text-gray-500 mt-2 font-mono">{address}</p>
        </div>
      </main>
    );
  }

  if (!contractAddress) {
    return (
      <main className="min-h-screen">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-20">
          <h1 className="text-2xl font-bold mb-8">Admin Panel</h1>
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Contract Not Deployed</h2>
            <p className="text-gray-400 mb-4">
              Deploy the SolarLanternNFT contract and update the environment
              variables:
            </p>
            <ul className="list-disc list-inside text-gray-400 space-y-2">
              <li>
                <code className="text-yellow-400">
                  NEXT_PUBLIC_CONTRACT_ADDRESS_TESTNET
                </code>{" "}
                for Base Sepolia
              </li>
              <li>
                <code className="text-yellow-400">
                  NEXT_PUBLIC_CONTRACT_ADDRESS_MAINNET
                </code>{" "}
                for Base Mainnet
              </li>
            </ul>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <Header />

      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold">Admin Panel</h1>
          <a
            href={`${explorer}/address/${contractAddress}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            View Contract
          </a>
        </div>

        <div className="grid gap-6">
          {/* Current Stats */}
          <CampaignStats />

          {/* Campaign Management */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-6">Campaign Management</h2>

            <div className="grid gap-6">
              {/* Start New Campaign */}
              <div className="p-4 bg-gray-800/50 rounded-xl">
                <h3 className="font-medium mb-3">Start New Campaign</h3>
                <div className="flex gap-3">
                  <input
                    type="number"
                    value={newMaxSupply}
                    onChange={(e) => setNewMaxSupply(e.target.value)}
                    placeholder="Max supply"
                    className="flex-1 px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-yellow-400"
                  />
                  <Transaction
                    chainId={chain.id}
                    calls={[
                      {
                        to: contractAddress,
                        abi: SOLAR_LANTERN_ABI,
                        functionName: "startCampaign" as const,
                        args: [BigInt(newMaxSupply || "100")],
                      },
                    ]}
                    onSuccess={() => refetch()}
                  >
                    <TransactionButton
                      text="Start Campaign"
                      className="btn-primary whitespace-nowrap"
                    />
                  </Transaction>
                </div>
              </div>

              {/* Pause/Resume Campaign */}
              <div className="p-4 bg-gray-800/50 rounded-xl">
                <h3 className="font-medium mb-3">Campaign Status</h3>
                <div className="flex gap-3">
                  {campaignActive ? (
                    <Transaction
                      chainId={chain.id}
                      calls={[
                        {
                          to: contractAddress,
                          abi: SOLAR_LANTERN_ABI,
                          functionName: "pauseCampaign" as const,
                        },
                      ]}
                      onSuccess={() => refetch()}
                    >
                      <TransactionButton
                        text="Pause Campaign"
                        className="btn-secondary"
                      />
                    </Transaction>
                  ) : (
                    <Transaction
                      chainId={chain.id}
                      calls={[
                        {
                          to: contractAddress,
                          abi: SOLAR_LANTERN_ABI,
                          functionName: "resumeCampaign" as const,
                        },
                      ]}
                      onSuccess={() => refetch()}
                    >
                      <TransactionButton
                        text="Resume Campaign"
                        className="btn-primary"
                      />
                    </Transaction>
                  )}
                </div>
              </div>

              {/* Withdraw Funds */}
              <div className="p-4 bg-gray-800/50 rounded-xl">
                <h3 className="font-medium mb-3">Withdraw Funds</h3>
                <p className="text-sm text-gray-400 mb-3">
                  Withdraw all contract funds to the fund recipient address.
                </p>
                {fundRecipient && (
                  <p className="text-xs text-gray-500 mb-3 font-mono">
                    Recipient: {fundRecipient}
                  </p>
                )}
                <Transaction
                  chainId={chain.id}
                  calls={[
                    {
                      to: contractAddress,
                      abi: SOLAR_LANTERN_ABI,
                      functionName: "withdraw" as const,
                    },
                  ]}
                  onSuccess={() => refetch()}
                >
                  <TransactionButton
                    text="Withdraw to Recipient"
                    className="btn-secondary"
                  />
                </Transaction>
              </div>
            </div>
          </div>

          {/* Settings */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-6">Settings</h2>

            <div className="grid gap-6">
              {/* Update Mint Price */}
              <div className="p-4 bg-gray-800/50 rounded-xl">
                <h3 className="font-medium mb-3">Mint Price</h3>
                {currentMintPrice && (
                  <p className="text-sm text-gray-400 mb-3">
                    Current: {formatEther(currentMintPrice)} ETH
                  </p>
                )}
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={newMintPrice}
                    onChange={(e) => setNewMintPrice(e.target.value)}
                    placeholder="Price in ETH"
                    className="flex-1 px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-yellow-400"
                  />
                  <Transaction
                    chainId={chain.id}
                    calls={[
                      {
                        to: contractAddress,
                        abi: SOLAR_LANTERN_ABI,
                        functionName: "setMintPrice" as const,
                        args: [parseEther(newMintPrice || "0.01")],
                      },
                    ]}
                    onSuccess={() => refetch()}
                  >
                    <TransactionButton
                      text="Update Price"
                      className="btn-secondary whitespace-nowrap"
                    />
                  </Transaction>
                </div>
              </div>

              {/* Update Fund Recipient */}
              <div className="p-4 bg-gray-800/50 rounded-xl">
                <h3 className="font-medium mb-3">Fund Recipient</h3>
                {fundRecipient && (
                  <p className="text-sm text-gray-400 mb-3 font-mono truncate">
                    Current: {fundRecipient}
                  </p>
                )}
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={newRecipient}
                    onChange={(e) => setNewRecipient(e.target.value)}
                    placeholder="0x..."
                    className="flex-1 px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-yellow-400 font-mono text-sm"
                  />
                  <Transaction
                    chainId={chain.id}
                    calls={[
                      {
                        to: contractAddress,
                        abi: SOLAR_LANTERN_ABI,
                        functionName: "setFundRecipient" as const,
                        args: [newRecipient as `0x${string}`],
                      },
                    ]}
                    onSuccess={() => refetch()}
                  >
                    <TransactionButton
                      text="Update"
                      className="btn-secondary"
                      disabled={!newRecipient.startsWith("0x")}
                    />
                  </Transaction>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
