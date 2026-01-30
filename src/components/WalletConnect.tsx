"use client";

import {
  ConnectWallet,
  Wallet,
  WalletDropdown,
  WalletDropdownDisconnect,
  WalletDropdownLink,
} from "@coinbase/onchainkit/wallet";
import {
  Address,
  Avatar,
  Name,
  Identity,
} from "@coinbase/onchainkit/identity";
import { useAccount } from "wagmi";
import { getNetwork, networkConfig } from "@/config/networks";

export function WalletConnect() {
  const { isConnected } = useAccount();
  const network = getNetwork();
  const { name: networkName, explorer } = networkConfig[network];

  return (
    <div className="flex items-center gap-3">
      <span className="text-xs px-2 py-1 rounded-full bg-gray-800 text-gray-400">
        {networkName}
      </span>
      <Wallet>
        <ConnectWallet className="btn-secondary">
          <Avatar className="h-6 w-6" />
          <Name />
        </ConnectWallet>
        <WalletDropdown>
          <Identity className="px-4 pt-3 pb-2" hasCopyAddressOnClick>
            <Avatar />
            <Name />
            <Address />
          </Identity>
          <WalletDropdownLink icon="wallet" href={explorer} target="_blank">
            View on Explorer
          </WalletDropdownLink>
          <WalletDropdownDisconnect />
        </WalletDropdown>
      </Wallet>
    </div>
  );
}
