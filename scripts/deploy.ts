import hre from "hardhat";

async function main() {
  console.log("🚀 Deploying AgriChain Smart Contracts...\n");

  // ============ Deploy ProductRegistry ============
  const ProductRegistry = await hre.ethers.getContractFactory("ProductRegistry");
  const productRegistry = await ProductRegistry.deploy();
  await productRegistry.waitForDeployment();
  const productRegistryAddress = await productRegistry.getAddress();
  console.log(`✅ ProductRegistry deployed at: ${productRegistryAddress}`);

  // ============ Deploy SupplyChainTracker ============
  const SupplyChainTracker = await hre.ethers.getContractFactory("SupplyChainTracker");
  const supplyChainTracker = await SupplyChainTracker.deploy();
  await supplyChainTracker.waitForDeployment();
  const supplyChainTrackerAddress = await supplyChainTracker.getAddress();
  console.log(`✅ SupplyChainTracker deployed at: ${supplyChainTrackerAddress}`);

  // ============ Register Sample Products (local dev) ============
  console.log("\n📦 Registering sample products...");

  const [deployer] = await hre.ethers.getSigners();

  const sampleProducts = [
    {
      id: "PROD-RICE-001",
      name: "Gạo ST25 - Nàng Thơm Chợ Đào",
      category: "RICE",
      origin: "Cần Thơ, Đồng bằng Sông Cửu Long",
      farm: "Nông trại An Phú",
      farmer: "FARMER-001",
      harvest: Math.floor(new Date("2026-05-04").getTime() / 1000),
    },
    {
      id: "PROD-COFFEE-002",
      name: "Cà Phê Arabica Buôn Ma Thuột",
      category: "COFFEE",
      origin: "Đắk Lắk, Tây Nguyên",
      farm: "HTX Cà Phê Buôn Ma Thuột",
      farmer: "FARMER-002",
      harvest: Math.floor(new Date("2026-04-19").getTime() / 1000),
    },
  ];

  for (const p of sampleProducts) {
    const tx = await productRegistry.registerProduct(
      p.id, p.name, p.category, p.origin, p.farm, p.farmer, p.harvest
    );
    await tx.wait();
    console.log(`  ✅ Registered: ${p.id} - ${p.name}`);
  }

  // ============ Record Sample Supply Chain Events ============
  console.log("\n🔗 Recording sample supply chain events...");

  const events = [
    {
      productId: "PROD-RICE-001",
      action: 0, // HARVEST
      location: "Cần Thơ, Vietnam",
      responsible: "Nguyễn Văn An - Nông trại An Phú",
      temp: 285, // 28.5°C
      humidity: 72,
      notes: "Thu hoạch lúa ST25 vụ Đông Xuân 2026. Độ ẩm: 14.2%",
    },
    {
      productId: "PROD-RICE-001",
      action: 1, // PROCESS
      location: "Cần Thơ, Vietnam",
      responsible: "Công ty TNHH Xay Xát Mekong",
      temp: 300, // 30.0°C
      humidity: 55,
      notes: "Xay xát và đánh bóng gạo ST25. Tỷ lệ thu hồi: 68%",
    },
    {
      productId: "PROD-COFFEE-002",
      action: 0, // HARVEST
      location: "Đắk Lắk, Vietnam",
      responsible: "Trần Thị Bình - HTX Cà Phê Buôn Ma Thuột",
      temp: 240, // 24.0°C
      humidity: 65,
      notes: "Thu hoạch cà phê Arabica chín đỏ. Tỷ lệ chín >95%",
    },
  ];

  for (const e of events) {
    const tx = await supplyChainTracker.recordEvent(
      e.productId,
      e.action,
      e.location,
      e.responsible,
      e.temp,
      e.humidity,
      e.notes
    );
    await tx.wait();
    console.log(`  ✅ Recorded: ${e.productId} - action ${e.action}`);
  }

  // ============ Verify some events ============
  console.log("\n✅ Verifying events...");
  const verifyTx1 = await supplyChainTracker.verifyEvent("PROD-RICE-001", 0);
  await verifyTx1.wait();
  const verifyTx2 = await supplyChainTracker.verifyEvent("PROD-RICE-001", 1);
  await verifyTx2.wait();
  console.log("  ✅ Verified 2 events for PROD-RICE-001");

  // ============ Summary ============
  console.log("\n" + "=".repeat(60));
  console.log("🎉 DEPLOYMENT COMPLETE!");
  console.log("=".repeat(60));
  console.log(`\n📋 Contract Addresses:`);
  console.log(`   ProductRegistry:      ${productRegistryAddress}`);
  console.log(`   SupplyChainTracker:   ${supplyChainTrackerAddress}`);
  console.log(`\n📊 Stats:`);
  console.log(`   Products registered:  ${await productRegistry.getProductCount()}`);
  console.log(`   Products tracked:     ${await supplyChainTracker.getTrackedProductCount()}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
