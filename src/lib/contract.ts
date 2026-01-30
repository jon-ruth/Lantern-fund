// Contract ABI and interaction helpers
import { MINT_PRICE_WEI } from "@/config/networks";

export const SOLAR_LANTERN_ABI = [
  // Read functions
  {
    inputs: [],
    name: "name",
    outputs: [{ type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "symbol",
    outputs: [{ type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalSupply",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "maxSupply",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "mintPrice",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "campaignActive",
    outputs: [{ type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "campaignId",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "campaignMinted",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "campaignMaxSupply",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "fundRecipient",
    outputs: [{ type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ type: "uint256", name: "tokenId" }],
    name: "tokenURI",
    outputs: [{ type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ type: "uint256", name: "tokenId" }],
    name: "ownerOf",
    outputs: [{ type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ type: "address", name: "owner" }],
    name: "balanceOf",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  // Write functions
  {
    inputs: [],
    name: "mint",
    outputs: [{ type: "uint256" }],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [{ type: "uint256", name: "_maxSupply" }],
    name: "startCampaign",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "pauseCampaign",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "resumeCampaign",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "withdraw",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ type: "address", name: "_recipient" }],
    name: "setFundRecipient",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ type: "uint256", name: "_price" }],
    name: "setMintPrice",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  // Events
  {
    anonymous: false,
    inputs: [
      { indexed: true, type: "address", name: "to" },
      { indexed: true, type: "uint256", name: "tokenId" },
      { indexed: false, type: "uint256", name: "campaignId" },
    ],
    name: "LanternMinted",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, type: "uint256", name: "campaignId" },
      { indexed: false, type: "uint256", name: "maxSupply" },
    ],
    name: "CampaignStarted",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [{ indexed: true, type: "uint256", name: "campaignId" }],
    name: "CampaignPaused",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [{ indexed: true, type: "uint256", name: "campaignId" }],
    name: "CampaignResumed",
    type: "event",
  },
] as const;

export function getMintConfig(contractAddress: `0x${string}`) {
  return {
    address: contractAddress,
    abi: SOLAR_LANTERN_ABI,
    functionName: "mint" as const,
    value: MINT_PRICE_WEI,
  };
}
