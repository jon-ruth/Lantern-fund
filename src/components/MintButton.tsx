"use client";

import { useCallback, useState } from "react";
import {
  Transaction,
  TransactionButton,
  TransactionStatus,
  TransactionStatusAction,
  TransactionStatusLabel,
} from "@coinbase/onchainkit/transaction";
import { useAccount } from "wagmi";
import { SOLAR_LANTERN_ABI } from "@/lib/contract";
import { getContractAddress, MINT_PRICE, MINT_PRICE_WEI, getChain } from "@/config/networks";

interface MintButtonProps {
  onSuccess?: (txHash: string) => void;
  disabled?: boolean;
}

export function MintButton({ onSuccess, disabled }: MintButtonProps) {
  const { isConnected } = useAccount();
  const [isPending, setIsPending] = useState(false);
  const contractAddress = getContractAddress();
  const chain = getChain();

  const calls = contractAddress
    ? [
        {
          to: contractAddress,
          abi: SOLAR_LANTERN_ABI,
          functionName: "mint" as const,
          value: MINT_PRICE_WEI,
        },
      ]
    : [];

  const handleSuccess = useCallback(
    (response: { transactionReceipts: Array<{ transactionHash: string }> }) => {
      setIsPending(false);
      const txHash = response.transactionReceipts[0]?.transactionHash;
      if (txHash && onSuccess) {
        onSuccess(txHash);
      }
    },
    [onSuccess]
  );

  const handleError = useCallback((error: { message: string }) => {
    setIsPending(false);
    console.error("Mint error:", error);
  }, []);

  if (!contractAddress) {
    return (
      <div className="text-center p-4 bg-yellow-900/20 border border-yellow-600 rounded-xl">
        <p className="text-yellow-400">Contract not deployed yet</p>
        <p className="text-sm text-gray-400 mt-1">
          Deploy the contract and update NEXT_PUBLIC_CONTRACT_ADDRESS
        </p>
      </div>
    );
  }

  if (!isConnected) {
    return null;
  }

  return (
    <div className="w-full">
      <Transaction
        chainId={chain.id}
        calls={calls}
        onSuccess={handleSuccess}
        onError={handleError}
        onStatus={(status) => setIsPending(status.statusName === "transactionPending")}
      >
        <TransactionButton
          text={`Mint Lantern (${MINT_PRICE} ETH)`}
          disabled={disabled || isPending}
          className="btn-primary w-full text-center justify-center"
        />
        <TransactionStatus>
          <TransactionStatusLabel />
          <TransactionStatusAction />
        </TransactionStatus>
      </Transaction>
    </div>
  );
}
