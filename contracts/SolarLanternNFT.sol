// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";
import "@openzeppelin/contracts/utils/Base64.sol";

/**
 * @title SolarLanternNFT
 * @dev ERC721 NFT contract for funding solar lanterns
 * Each NFT represents a donation that funds a physical solar lantern
 */
contract SolarLanternNFT is ERC721, ERC721Enumerable, Ownable {
    using Strings for uint256;

    // Campaign state
    uint256 public campaignId;
    uint256 public campaignMinted;
    uint256 public campaignMaxSupply;
    bool public campaignActive;

    // Pricing and funds
    uint256 public mintPrice = 0.01 ether;
    address public fundRecipient;

    // Token counter
    uint256 private _tokenIdCounter;

    // Base URI for token metadata
    string public baseTokenURI;

    // Events
    event LanternMinted(address indexed to, uint256 indexed tokenId, uint256 campaignId);
    event CampaignStarted(uint256 indexed campaignId, uint256 maxSupply);
    event CampaignPaused(uint256 indexed campaignId);
    event CampaignResumed(uint256 indexed campaignId);
    event FundsWithdrawn(address indexed to, uint256 amount);
    event MintPriceUpdated(uint256 oldPrice, uint256 newPrice);
    event FundRecipientUpdated(address indexed oldRecipient, address indexed newRecipient);

    constructor(
        address _fundRecipient,
        string memory _baseTokenURI
    ) ERC721("Solar Lantern", "LANTERN") Ownable(msg.sender) {
        require(_fundRecipient != address(0), "Invalid fund recipient");
        fundRecipient = _fundRecipient;
        baseTokenURI = _baseTokenURI;
    }

    /**
     * @dev Start a new campaign with a max supply
     * @param _maxSupply Maximum number of NFTs that can be minted in this campaign
     */
    function startCampaign(uint256 _maxSupply) external onlyOwner {
        require(_maxSupply > 0, "Max supply must be > 0");

        campaignId++;
        campaignMinted = 0;
        campaignMaxSupply = _maxSupply;
        campaignActive = true;

        emit CampaignStarted(campaignId, _maxSupply);
    }

    /**
     * @dev Pause the current campaign
     */
    function pauseCampaign() external onlyOwner {
        require(campaignActive, "Campaign not active");
        campaignActive = false;
        emit CampaignPaused(campaignId);
    }

    /**
     * @dev Resume the current campaign
     */
    function resumeCampaign() external onlyOwner {
        require(!campaignActive, "Campaign already active");
        require(campaignId > 0, "No campaign exists");
        require(campaignMinted < campaignMaxSupply, "Campaign sold out");

        campaignActive = true;
        emit CampaignResumed(campaignId);
    }

    /**
     * @dev Mint a new lantern NFT
     * @return tokenId The ID of the newly minted token
     */
    function mint() external payable returns (uint256) {
        require(campaignActive, "Campaign not active");
        require(campaignMinted < campaignMaxSupply, "Campaign sold out");
        require(msg.value >= mintPrice, "Insufficient payment");

        _tokenIdCounter++;
        uint256 tokenId = _tokenIdCounter;
        campaignMinted++;

        _safeMint(msg.sender, tokenId);

        // Refund excess payment
        if (msg.value > mintPrice) {
            payable(msg.sender).transfer(msg.value - mintPrice);
        }

        emit LanternMinted(msg.sender, tokenId, campaignId);
        return tokenId;
    }

    /**
     * @dev Withdraw all funds to the fund recipient
     */
    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");

        payable(fundRecipient).transfer(balance);
        emit FundsWithdrawn(fundRecipient, balance);
    }

    /**
     * @dev Update the mint price
     * @param _newPrice New price in wei
     */
    function setMintPrice(uint256 _newPrice) external onlyOwner {
        require(_newPrice > 0, "Price must be > 0");
        uint256 oldPrice = mintPrice;
        mintPrice = _newPrice;
        emit MintPriceUpdated(oldPrice, _newPrice);
    }

    /**
     * @dev Update the fund recipient address
     * @param _newRecipient New recipient address
     */
    function setFundRecipient(address _newRecipient) external onlyOwner {
        require(_newRecipient != address(0), "Invalid recipient");
        address oldRecipient = fundRecipient;
        fundRecipient = _newRecipient;
        emit FundRecipientUpdated(oldRecipient, _newRecipient);
    }

    /**
     * @dev Update the base token URI
     * @param _newBaseURI New base URI
     */
    function setBaseTokenURI(string memory _newBaseURI) external onlyOwner {
        baseTokenURI = _newBaseURI;
    }

    /**
     * @dev Get the max supply across all campaigns
     */
    function maxSupply() external view returns (uint256) {
        return campaignMaxSupply;
    }

    /**
     * @dev Returns the token URI for a given token ID
     * @param tokenId The token ID
     */
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);

        // If baseTokenURI is set, use it
        if (bytes(baseTokenURI).length > 0) {
            return string(abi.encodePacked(baseTokenURI, tokenId.toString()));
        }

        // Otherwise, return on-chain metadata
        return _generateOnChainMetadata(tokenId);
    }

    /**
     * @dev Generate on-chain metadata for a token
     * @param tokenId The token ID
     */
    function _generateOnChainMetadata(uint256 tokenId) internal pure returns (string memory) {
        string memory name = string(abi.encodePacked("Solar Lantern #", tokenId.toString()));
        string memory description = "A unique Solar Lantern NFT that funds a real solar lantern for someone in need.";

        // Generate a simple placeholder image URL
        // In production, this would be replaced with the actual generative art
        string memory image = string(abi.encodePacked(
            "https://solar-lantern-fund.vercel.app/api/lantern/",
            tokenId.toString()
        ));

        string memory json = string(abi.encodePacked(
            '{"name":"', name,
            '","description":"', description,
            '","image":"', image,
            '","attributes":[{"trait_type":"Campaign","value":"1"},{"trait_type":"Token ID","value":"', tokenId.toString(), '"}]}'
        ));

        return string(abi.encodePacked(
            "data:application/json;base64,",
            Base64.encode(bytes(json))
        ));
    }

    // Required overrides for ERC721Enumerable
    function _update(address to, uint256 tokenId, address auth)
        internal
        override(ERC721, ERC721Enumerable)
        returns (address)
    {
        return super._update(to, tokenId, auth);
    }

    function _increaseBalance(address account, uint128 value)
        internal
        override(ERC721, ERC721Enumerable)
    {
        super._increaseBalance(account, value);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721Enumerable)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
