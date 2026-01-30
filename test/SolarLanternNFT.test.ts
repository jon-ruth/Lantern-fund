import { expect } from "chai";
import { ethers } from "hardhat";
import { SolarLanternNFT } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("SolarLanternNFT", function () {
  let contract: SolarLanternNFT;
  let owner: SignerWithAddress;
  let user1: SignerWithAddress;
  let user2: SignerWithAddress;
  let fundRecipient: SignerWithAddress;

  const MINT_PRICE = ethers.parseEther("0.01");
  const CAMPAIGN_MAX_SUPPLY = 100;

  beforeEach(async function () {
    [owner, user1, user2, fundRecipient] = await ethers.getSigners();

    const SolarLanternNFT = await ethers.getContractFactory("SolarLanternNFT");
    contract = await SolarLanternNFT.deploy(fundRecipient.address, "");
    await contract.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the correct name and symbol", async function () {
      expect(await contract.name()).to.equal("Solar Lantern");
      expect(await contract.symbol()).to.equal("LANTERN");
    });

    it("Should set the correct fund recipient", async function () {
      expect(await contract.fundRecipient()).to.equal(fundRecipient.address);
    });

    it("Should set the correct mint price", async function () {
      expect(await contract.mintPrice()).to.equal(MINT_PRICE);
    });

    it("Should have no active campaign initially", async function () {
      expect(await contract.campaignActive()).to.equal(false);
      expect(await contract.campaignId()).to.equal(0);
    });
  });

  describe("Campaign Management", function () {
    it("Should allow owner to start a campaign", async function () {
      await expect(contract.startCampaign(CAMPAIGN_MAX_SUPPLY))
        .to.emit(contract, "CampaignStarted")
        .withArgs(1, CAMPAIGN_MAX_SUPPLY);

      expect(await contract.campaignActive()).to.equal(true);
      expect(await contract.campaignId()).to.equal(1);
      expect(await contract.campaignMaxSupply()).to.equal(CAMPAIGN_MAX_SUPPLY);
    });

    it("Should not allow non-owner to start a campaign", async function () {
      await expect(
        contract.connect(user1).startCampaign(CAMPAIGN_MAX_SUPPLY)
      ).to.be.revertedWithCustomError(contract, "OwnableUnauthorizedAccount");
    });

    it("Should allow owner to pause and resume campaign", async function () {
      await contract.startCampaign(CAMPAIGN_MAX_SUPPLY);

      await expect(contract.pauseCampaign())
        .to.emit(contract, "CampaignPaused")
        .withArgs(1);
      expect(await contract.campaignActive()).to.equal(false);

      await expect(contract.resumeCampaign())
        .to.emit(contract, "CampaignResumed")
        .withArgs(1);
      expect(await contract.campaignActive()).to.equal(true);
    });
  });

  describe("Minting", function () {
    beforeEach(async function () {
      await contract.startCampaign(CAMPAIGN_MAX_SUPPLY);
    });

    it("Should allow minting with correct payment", async function () {
      await expect(contract.connect(user1).mint({ value: MINT_PRICE }))
        .to.emit(contract, "LanternMinted")
        .withArgs(user1.address, 1, 1);

      expect(await contract.ownerOf(1)).to.equal(user1.address);
      expect(await contract.totalSupply()).to.equal(1);
      expect(await contract.campaignMinted()).to.equal(1);
    });

    it("Should refund excess payment", async function () {
      const excessPayment = ethers.parseEther("0.02");
      const balanceBefore = await ethers.provider.getBalance(user1.address);

      const tx = await contract.connect(user1).mint({ value: excessPayment });
      const receipt = await tx.wait();
      const gasUsed = receipt!.gasUsed * receipt!.gasPrice;

      const balanceAfter = await ethers.provider.getBalance(user1.address);
      const expectedBalance = balanceBefore - MINT_PRICE - gasUsed;

      expect(balanceAfter).to.equal(expectedBalance);
    });

    it("Should reject minting with insufficient payment", async function () {
      const insufficientPayment = ethers.parseEther("0.005");
      await expect(
        contract.connect(user1).mint({ value: insufficientPayment })
      ).to.be.revertedWith("Insufficient payment");
    });

    it("Should reject minting when campaign is not active", async function () {
      await contract.pauseCampaign();
      await expect(
        contract.connect(user1).mint({ value: MINT_PRICE })
      ).to.be.revertedWith("Campaign not active");
    });

    it("Should reject minting when campaign is sold out", async function () {
      await contract.startCampaign(2); // Start a new campaign with max supply 2

      await contract.connect(user1).mint({ value: MINT_PRICE });
      await contract.connect(user1).mint({ value: MINT_PRICE });

      await expect(
        contract.connect(user1).mint({ value: MINT_PRICE })
      ).to.be.revertedWith("Campaign sold out");
    });
  });

  describe("Funds", function () {
    beforeEach(async function () {
      await contract.startCampaign(CAMPAIGN_MAX_SUPPLY);
    });

    it("Should allow owner to withdraw funds", async function () {
      await contract.connect(user1).mint({ value: MINT_PRICE });
      await contract.connect(user2).mint({ value: MINT_PRICE });

      const recipientBalanceBefore = await ethers.provider.getBalance(fundRecipient.address);

      await expect(contract.withdraw())
        .to.emit(contract, "FundsWithdrawn")
        .withArgs(fundRecipient.address, MINT_PRICE * 2n);

      const recipientBalanceAfter = await ethers.provider.getBalance(fundRecipient.address);
      expect(recipientBalanceAfter - recipientBalanceBefore).to.equal(MINT_PRICE * 2n);
    });

    it("Should reject withdraw with no funds", async function () {
      await expect(contract.withdraw()).to.be.revertedWith("No funds to withdraw");
    });

    it("Should not allow non-owner to withdraw", async function () {
      await contract.connect(user1).mint({ value: MINT_PRICE });
      await expect(
        contract.connect(user1).withdraw()
      ).to.be.revertedWithCustomError(contract, "OwnableUnauthorizedAccount");
    });
  });

  describe("Admin Functions", function () {
    it("Should allow owner to update mint price", async function () {
      const newPrice = ethers.parseEther("0.02");
      await expect(contract.setMintPrice(newPrice))
        .to.emit(contract, "MintPriceUpdated")
        .withArgs(MINT_PRICE, newPrice);

      expect(await contract.mintPrice()).to.equal(newPrice);
    });

    it("Should allow owner to update fund recipient", async function () {
      await expect(contract.setFundRecipient(user1.address))
        .to.emit(contract, "FundRecipientUpdated")
        .withArgs(fundRecipient.address, user1.address);

      expect(await contract.fundRecipient()).to.equal(user1.address);
    });

    it("Should reject invalid fund recipient", async function () {
      await expect(
        contract.setFundRecipient(ethers.ZeroAddress)
      ).to.be.revertedWith("Invalid recipient");
    });
  });

  describe("Token URI", function () {
    beforeEach(async function () {
      await contract.startCampaign(CAMPAIGN_MAX_SUPPLY);
      await contract.connect(user1).mint({ value: MINT_PRICE });
    });

    it("Should return on-chain metadata when no base URI", async function () {
      const uri = await contract.tokenURI(1);
      expect(uri).to.match(/^data:application\/json;base64,/);

      // Decode and verify JSON
      const base64Data = uri.replace("data:application/json;base64,", "");
      const json = JSON.parse(Buffer.from(base64Data, "base64").toString());

      expect(json.name).to.equal("Solar Lantern #1");
      expect(json.description).to.include("Solar Lantern NFT");
    });

    it("Should use base URI when set", async function () {
      await contract.setBaseTokenURI("https://example.com/metadata/");
      const uri = await contract.tokenURI(1);
      expect(uri).to.equal("https://example.com/metadata/1");
    });

    it("Should revert for non-existent token", async function () {
      await expect(contract.tokenURI(999)).to.be.revertedWithCustomError(
        contract,
        "ERC721NonexistentToken"
      );
    });
  });
});
