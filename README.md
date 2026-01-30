# Solar Lantern Fund

A Base miniapp that sells NFTs to fund solar lanterns for people without electricity. Each NFT is a unique, generative artwork that represents a real-world donation.

## Features

- **Generative NFT Art**: Each lantern NFT has unique colors, patterns, and decorations
- **Campaign-based Minting**: Run limited campaigns (e.g., 100 lanterns per batch)
- **OnchainKit Integration**: Seamless wallet connection via Coinbase Wallet
- **Admin Panel**: Manage campaigns, withdraw funds, and update settings
- **Testnet/Mainnet Support**: Easy switching between Base Sepolia and Base Mainnet

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy the example environment file and fill in your values:

```bash
cp .env.example .env.local
```

Required variables:
- `NEXT_PUBLIC_NETWORK`: `testnet` or `mainnet`
- `NEXT_PUBLIC_ADMIN_ADDRESSES`: Comma-separated admin wallet addresses

### 3. Deploy Smart Contract

First, compile the contracts:

```bash
npm run compile
```

Deploy to Base Sepolia testnet:

```bash
# Add your deployer private key to .env
# DEPLOYER_PRIVATE_KEY=your_private_key_here

npm run deploy:testnet
```

After deployment, update your `.env.local` with the contract address.

### 4. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Project Structure

```
├── contracts/              # Solidity smart contracts
│   └── SolarLanternNFT.sol # Main NFT contract
├── scripts/                # Deployment scripts
├── src/
│   ├── app/               # Next.js app directory
│   │   ├── admin/         # Admin panel
│   │   ├── api/           # API routes (lantern image generation)
│   │   └── page.tsx       # Main minting page
│   ├── components/        # React components
│   ├── config/            # Network and app configuration
│   ├── lib/               # Utility functions and contract ABI
│   └── providers/         # Web3 providers
├── test/                  # Contract tests
└── hardhat.config.ts      # Hardhat configuration
```

## Smart Contract

The `SolarLanternNFT` contract is built with OpenZeppelin and includes:

- **ERC-721 Enumerable**: Full NFT standard with enumeration
- **Campaign Management**: Start, pause, and resume campaigns
- **Configurable Pricing**: Admin can update mint price
- **Fund Management**: Withdraw funds to designated recipient
- **On-chain Metadata**: Fallback metadata if no base URI set

### Contract Functions

| Function | Description |
|----------|-------------|
| `mint()` | Mint a new lantern NFT (0.01 ETH) |
| `startCampaign(maxSupply)` | Start a new campaign |
| `pauseCampaign()` | Pause current campaign |
| `resumeCampaign()` | Resume paused campaign |
| `withdraw()` | Withdraw funds to recipient |
| `setMintPrice(price)` | Update mint price |
| `setFundRecipient(address)` | Update fund recipient |

## Deployment

### Testnet (Base Sepolia)

1. Get testnet ETH from [Base Sepolia Faucet](https://www.coinbase.com/faucets/base-ethereum-goerli-faucet)
2. Add your private key to `.env`
3. Run `npm run deploy:testnet`

### Mainnet (Base)

1. Ensure you have ETH on Base
2. Run `npm run deploy:mainnet`
3. Verify the contract:
   ```bash
   npx hardhat verify --network base CONTRACT_ADDRESS "FUND_RECIPIENT" ""
   ```

## Admin Panel

Access the admin panel at `/admin` (requires admin wallet).

Features:
- Start new campaigns with custom supply
- Pause/resume active campaigns
- View campaign statistics
- Withdraw funds to recipient
- Update mint price and recipient address

## Roadmap

### v1 (Current)
- [x] Generative NFT artwork
- [x] Campaign-based minting
- [x] Admin panel
- [x] Wallet connection (Coinbase Wallet)

### v2 (Planned)
- [ ] Recipient matching after lantern distribution
- [ ] Fiat payment option
- [ ] Enhanced generative art
- [ ] Social sharing features

## License

MIT
