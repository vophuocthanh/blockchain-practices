import { expect } from "chai";
import hre from "hardhat";
import type { ProductRegistry, SupplyChainTracker } from "../typechain-types";

describe("AgriChain Smart Contracts", function () {
  let productRegistry: ProductRegistry;
  let supplyChainTracker: SupplyChainTracker;
  let owner: { address: string };

  const PRODUCT_ID = "PROD-RICE-001";

  before(async function () {
    const [signer] = await hre.ethers.getSigners();
    owner = signer;

    // Deploy ProductRegistry
    const ProductRegistry = await hre.ethers.getContractFactory("ProductRegistry");
    productRegistry = (await ProductRegistry.deploy()) as unknown as ProductRegistry;
    await productRegistry.waitForDeployment();

    // Deploy SupplyChainTracker
    const SupplyChainTracker = await hre.ethers.getContractFactory("SupplyChainTracker");
    supplyChainTracker =
      (await SupplyChainTracker.deploy()) as unknown as SupplyChainTracker;
    await supplyChainTracker.waitForDeployment();
  });

  // ==================== ProductRegistry Tests ====================

  describe("ProductRegistry", function () {
    it("Should register a new product", async function () {
      await productRegistry.registerProduct(
        PRODUCT_ID,
        "Gạo ST25",
        "RICE",
        "Cần Thơ, Vietnam",
        "Nông trại An Phú",
        "FARMER-001",
        Math.floor(Date.now() / 1000)
      );

      expect(await productRegistry.productExists(PRODUCT_ID)).to.be.true;
      expect(await productRegistry.getProductCount()).to.be.at.least(1);
    });

    it("Should return product details", async function () {
      const product = await productRegistry.getProduct(PRODUCT_ID);
      expect(product.name).to.equal("Gạo ST25");
      expect(product.category).to.equal("RICE");
      expect(product.origin).to.equal("Cần Thơ, Vietnam");
      expect(product.farmName).to.equal("Nông trại An Phú");
    });

    it("Should revert when registering duplicate product", async function () {
      await expect(
        productRegistry.registerProduct(
          PRODUCT_ID,
          "Gạo ST25",
          "RICE",
          "Cần Thơ",
          "Farm",
          "FARMER",
          Math.floor(Date.now() / 1000)
        )
      ).to.be.revertedWithCustomError(productRegistry, "ProductAlreadyExists");
    });

    it("Should get product count", async function () {
      expect(await productRegistry.getProductCount()).to.be.at.least(1);
    });
  });

  // ==================== SupplyChainTracker Tests ====================

  describe("SupplyChainTracker", function () {
    it("Should record a supply chain event", async function () {
      await supplyChainTracker.recordEvent(
        PRODUCT_ID,
        0, // HARVEST
        "Cần Thơ, Vietnam",
        "Nguyễn Văn An",
        285, // 28.5°C
        72,  // 72% humidity
        "Thu hoạch lúa ST25"
      );

      expect(await supplyChainTracker.getEventCount(PRODUCT_ID)).to.equal(1);
    });

    it("Should return event details", async function () {
      const event = await supplyChainTracker.getSupplyChainEvent(PRODUCT_ID, 0);
      expect(event.productId).to.equal(PRODUCT_ID);
      expect(event.step).to.equal(1n);
      expect(event.location).to.equal("Cần Thơ, Vietnam");
      expect(event.temperature).to.equal(285);
      expect(event.humidity).to.equal(72);
      expect(event.verified).to.be.false;
    });

    it("Should verify an event (only verifier)", async function () {
      await supplyChainTracker.verifyEvent(PRODUCT_ID, 0);
      const event = await supplyChainTracker.getSupplyChainEvent(PRODUCT_ID, 0);
      expect(event.verified).to.be.true;
    });

    it("Should return all events for a product", async function () {
      // Record second event
      await supplyChainTracker.recordEvent(
        PRODUCT_ID,
        1, // PROCESS
        "Cần Thơ, Vietnam",
        "Công ty Xay Xát Mekong",
        300,
        55,
        "Xay xát gạo"
      );

      const events = await supplyChainTracker.getProductEvents(PRODUCT_ID);
      expect(events.length).to.equal(2);
      expect(events[0].step).to.equal(1n);
      expect(events[1].step).to.equal(2n);
    });

    it("Should get tracked products", async function () {
      const products = await supplyChainTracker.getTrackedProducts();
      expect(products).to.include(PRODUCT_ID);
    });
  });
});
