import { base, baseSepolia } from "wagmi/chains";

export type NetworkType = "testnet" | "mainnet";

export const getNetwork = () => {
  const network = process.env.NEXT_PUBLIC_NETWORK as NetworkType;
  return network === "mainnet" ? "mainnet" : "testnet";
};

export const getChain = () => {
  return getNetwork() === "mainnet" ? base : baseSepolia;
};

export const getContractAddress = (): `0x${string}` | undefined => {
  const network = getNetwork();
  const address =
    network === "mainnet"
      ? process.env.NEXT_PUBLIC_CONTRACT_ADDRESS_MAINNET
      : process.env.NEXT_PUBLIC_CONTRACT_ADDRESS_TESTNET;
  return address as `0x${string}` | undefined;
};

export const getFundRecipient = (): `0x${string}` | undefined => {
  return process.env.NEXT_PUBLIC_FUND_RECIPIENT as `0x${string}` | undefined;
};

export const getAdminAddresses = (): string[] => {
  const addresses = process.env.NEXT_PUBLIC_ADMIN_ADDRESSES || "";
  return addresses
    .split(",")
    .map((a) => a.trim().toLowerCase())
    .filter(Boolean);
};

export const isAdmin = (address?: string): boolean => {
  if (!address) return false;
  const admins = getAdminAddresses();
  return admins.includes(address.toLowerCase());
};

export const MINT_PRICE = "0.01"; // ETH
export const MINT_PRICE_WEI = BigInt("10000000000000000"); // 0.01 ETH in wei

export const networkConfig = {
  testnet: {
    chain: baseSepolia,
    name: "Base Sepolia",
    explorer: "https://sepolia.basescan.org",
  },
  mainnet: {
    chain: base,
    name: "Base",
    explorer: "https://basescan.org",
  },
};
