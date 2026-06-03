-- CreateEnum
CREATE TYPE "BlockStatus" AS ENUM ('confirmed', 'pending', 'rejected');

-- CreateEnum
CREATE TYPE "TransactionStatus" AS ENUM ('success', 'pending', 'failed');

-- CreateEnum
CREATE TYPE "SupplyChainAction" AS ENUM ('HARVEST', 'PROCESS', 'PACKAGE', 'TRANSPORT', 'STORE', 'QUALITY_CHECK', 'CERTIFY', 'DELIVER', 'RETAIL');

-- CreateEnum
CREATE TYPE "ProductCategory" AS ENUM ('RICE', 'COFFEE', 'TEA', 'FRUIT', 'VEGETABLE', 'SEAFOOD', 'LIVESTOCK', 'DAIRY');

-- CreateEnum
CREATE TYPE "ValidatorStatus" AS ENUM ('active', 'inactive', 'slashed');

-- CreateTable
CREATE TABLE "validators" (
    "id" TEXT NOT NULL,
    "validatorCode" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "stake" INTEGER NOT NULL,
    "blocksValidated" INTEGER NOT NULL DEFAULT 0,
    "uptime" DOUBLE PRECISION NOT NULL DEFAULT 100,
    "reputation" INTEGER NOT NULL DEFAULT 0,
    "status" "ValidatorStatus" NOT NULL DEFAULT 'active',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "validators_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blocks" (
    "id" TEXT NOT NULL,
    "index" INTEGER NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "hash" TEXT NOT NULL,
    "previousHash" TEXT NOT NULL,
    "nonce" INTEGER NOT NULL,
    "validatorId" TEXT,
    "transactionCount" INTEGER NOT NULL DEFAULT 0,
    "merkleRoot" TEXT NOT NULL,
    "status" "BlockStatus" NOT NULL DEFAULT 'confirmed',
    "size" INTEGER NOT NULL,
    "gasUsed" INTEGER NOT NULL,
    "gasLimit" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "blocks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transactions" (
    "id" TEXT NOT NULL,
    "blockId" TEXT,
    "blockIndex" INTEGER NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "fromAddress" TEXT NOT NULL,
    "toAddress" TEXT NOT NULL,
    "productId" TEXT,
    "action" "SupplyChainAction" NOT NULL,
    "data" JSONB NOT NULL,
    "hash" TEXT NOT NULL,
    "status" "TransactionStatus" NOT NULL DEFAULT 'success',
    "signature" TEXT NOT NULL,
    "fee" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "ProductCategory" NOT NULL,
    "origin" TEXT NOT NULL,
    "farmName" TEXT NOT NULL,
    "farmerId" TEXT NOT NULL,
    "harvestDate" TIMESTAMP(3) NOT NULL,
    "currentStatus" "SupplyChainAction" NOT NULL,
    "totalTransactions" INTEGER NOT NULL DEFAULT 0,
    "qualityScore" INTEGER NOT NULL DEFAULT 0,
    "certifications" TEXT[],
    "blockchainHash" TEXT NOT NULL,
    "currentHolder" TEXT NOT NULL,
    "estimatedDelivery" TIMESTAMP(3),
    "imageUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "supply_chain_events" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "step" INTEGER NOT NULL,
    "action" "SupplyChainAction" NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "location" TEXT NOT NULL,
    "responsibleParty" TEXT NOT NULL,
    "transactionHash" TEXT NOT NULL,
    "blockIndex" INTEGER NOT NULL,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "temperature" DOUBLE PRECISION,
    "humidity" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "supply_chain_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blockchain_stats" (
    "id" TEXT NOT NULL,
    "totalBlocks" INTEGER NOT NULL DEFAULT 0,
    "totalTransactions" INTEGER NOT NULL DEFAULT 0,
    "activeProducts" INTEGER NOT NULL DEFAULT 0,
    "verifiedCertifications" INTEGER NOT NULL DEFAULT 0,
    "averageBlockTime" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "networkHashRate" TEXT NOT NULL DEFAULT '0 H/s',
    "pendingTransactions" INTEGER NOT NULL DEFAULT 0,
    "validatorsCount" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "blockchain_stats_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "validators_validatorCode_key" ON "validators"("validatorCode");

-- CreateIndex
CREATE UNIQUE INDEX "blocks_index_key" ON "blocks"("index");

-- CreateIndex
CREATE UNIQUE INDEX "blocks_hash_key" ON "blocks"("hash");

-- CreateIndex
CREATE UNIQUE INDEX "transactions_hash_key" ON "transactions"("hash");

-- CreateIndex
CREATE UNIQUE INDEX "products_blockchainHash_key" ON "products"("blockchainHash");

-- AddForeignKey
ALTER TABLE "blocks" ADD CONSTRAINT "blocks_validatorId_fkey" FOREIGN KEY ("validatorId") REFERENCES "validators"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_blockId_fkey" FOREIGN KEY ("blockId") REFERENCES "blocks"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supply_chain_events" ADD CONSTRAINT "supply_chain_events_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
