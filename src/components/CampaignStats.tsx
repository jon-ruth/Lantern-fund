"use client";

import { useReadContracts } from "wagmi";
import { SOLAR_LANTERN_ABI } from "@/lib/contract";
import { getContractAddress, MINT_PRICE, getChain } from "@/config/networks";
import { formatEther } from "viem";

export function CampaignStats() {
  const contractAddress = getContractAddress();
  const chain = getChain();

  const { data, isLoading, error } = useReadContracts({
    contracts: contractAddress
      ? [
          {
            address: contractAddress,
            abi: SOLAR_LANTERN_ABI,
            functionName: "campaignMinted",
            chainId: chain.id,
          },
          {
            address: contractAddress,
            abi: SOLAR_LANTERN_ABI,
            functionName: "campaignMaxSupply",
            chainId: chain.id,
          },
          {
            address: contractAddress,
            abi: SOLAR_LANTERN_ABI,
            functionName: "campaignActive",
            chainId: chain.id,
          },
          {
            address: contractAddress,
            abi: SOLAR_LANTERN_ABI,
            functionName: "campaignId",
            chainId: chain.id,
          },
          {
            address: contractAddress,
            abi: SOLAR_LANTERN_ABI,
            functionName: "totalSupply",
            chainId: chain.id,
          },
        ]
      : [],
  });

  if (!contractAddress) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Campaign Stats</h3>
        <p className="text-gray-400">Contract not deployed</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="card animate-pulse">
        <h3 className="text-lg font-semibold mb-4">Campaign Stats</h3>
        <div className="space-y-3">
          <div className="h-4 bg-gray-800 rounded w-3/4"></div>
          <div className="h-4 bg-gray-800 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  const minted = data?.[0]?.result as bigint | undefined;
  const maxSupply = data?.[1]?.result as bigint | undefined;
  const isActive = data?.[2]?.result as boolean | undefined;
  const campaignId = data?.[3]?.result as bigint | undefined;
  const totalSupply = data?.[4]?.result as bigint | undefined;

  const mintedNum = minted ? Number(minted) : 0;
  const maxSupplyNum = maxSupply ? Number(maxSupply) : 0;
  const progress = maxSupplyNum > 0 ? (mintedNum / maxSupplyNum) * 100 : 0;
  const fundsRaised = mintedNum * parseFloat(MINT_PRICE);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Campaign Stats</h3>
        {isActive !== undefined && (
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              isActive
                ? "bg-green-900/50 text-green-400"
                : "bg-red-900/50 text-red-400"
            }`}
          >
            {isActive ? "Active" : "Paused"}
          </span>
        )}
      </div>

      <div className="space-y-4">
        {campaignId !== undefined && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Campaign</span>
            <span className="font-medium">#{Number(campaignId)}</span>
          </div>
        )}

        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-400">Lanterns Minted</span>
            <span className="font-medium">
              {mintedNum} / {maxSupplyNum}
            </span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-3">
            <div
              className="bg-gradient-to-r from-lantern-orange to-lantern-yellow h-3 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Funds Raised</span>
          <span className="font-medium text-lantern-yellow">
            {fundsRaised.toFixed(2)} ETH
          </span>
        </div>

        {totalSupply !== undefined && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Total Lanterns (All Campaigns)</span>
            <span className="font-medium">{Number(totalSupply)}</span>
          </div>
        )}

        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Mint Price</span>
          <span className="font-medium">{MINT_PRICE} ETH</span>
        </div>
      </div>
    </div>
  );
}
