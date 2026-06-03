import type {
  Block,
  Transaction,
  Product,
  Validator,
  BlockchainStats,
  SupplyChainEvent,
} from "@/types/blockchain";
import type {
  Block as PrismaBlock,
  Transaction as PrismaTransaction,
  Product as PrismaProduct,
  Validator as PrismaValidator,
  BlockchainStats as PrismaBlockchainStats,
  SupplyChainEvent as PrismaSupplyChainEvent,
} from "@prisma/client";

// ==================== VALIDATOR ====================

export function toValidatorResponse(v: PrismaValidator): Validator {
  return {
    id: v.id,
    name: v.name,
    address: v.address,
    stake: v.stake,
    blocksValidated: v.blocksValidated,
    uptime: v.uptime,
    reputation: v.reputation,
    status: v.status as Validator["status"],
  };
}

// ==================== BLOCK ====================

export function toBlockResponse(
  b: PrismaBlock & {
    transactions?: PrismaTransaction[];
    validator?: PrismaValidator | null;
  }
): Block {
  return {
    index: b.index,
    timestamp: b.timestamp.getTime(),
    hash: b.hash,
    previousHash: b.previousHash,
    nonce: b.nonce,
    validator: b.validator?.name ?? "Unknown",
    transactionCount: b.transactionCount,
    transactions: (b.transactions ?? []).map(toTransactionResponse),
    merkleRoot: b.merkleRoot,
    status: b.status as Block["status"],
    size: b.size,
    gasUsed: b.gasUsed,
    gasLimit: b.gasLimit,
  };
}

// ==================== TRANSACTION ====================

export function toTransactionResponse(
  t: PrismaTransaction & {
    block?: PrismaBlock | null;
    product?: PrismaProduct | null;
  }
): Transaction {
  return {
    id: t.id,
    blockIndex: t.blockIndex,
    timestamp: t.timestamp.getTime(),
    from: t.fromAddress,
    to: t.toAddress,
    productId: t.productId ?? "",
    action: t.action as Transaction["action"],
    data: t.data as unknown as Transaction["data"],
    hash: t.hash,
    status: t.status as Transaction["status"],
    signature: t.signature,
    fee: t.fee,
  };
}

// ==================== PRODUCT ====================

export function toProductResponse(
  p: PrismaProduct & {
    supplyChain?: PrismaSupplyChainEvent[];
  }
): Product {
  return {
    id: p.id,
    name: p.name,
    category: p.category as Product["category"],
    origin: p.origin,
    farmName: p.farmName,
    farmerId: p.farmerId,
    harvestDate: p.harvestDate.getTime(),
    currentStatus: p.currentStatus as Product["currentStatus"],
    totalTransactions: p.totalTransactions,
    qualityScore: p.qualityScore,
    certifications: p.certifications,
    blockchainHash: p.blockchainHash,
    currentHolder: p.currentHolder,
    estimatedDelivery: p.estimatedDelivery?.getTime() ?? 0,
    imageUrl: p.imageUrl ?? "",
    supplyChain: (p.supplyChain ?? []).map(toSupplyChainEventResponse),
  };
}

// ==================== SUPPLY CHAIN EVENT ====================

export function toSupplyChainEventResponse(
  e: PrismaSupplyChainEvent
): SupplyChainEvent {
  return {
    step: e.step,
    action: e.action as SupplyChainEvent["action"],
    timestamp: e.timestamp.getTime(),
    location: e.location,
    responsibleParty: e.responsibleParty,
    transactionHash: e.transactionHash,
    blockIndex: e.blockIndex,
    verified: e.verified,
    notes: e.notes ?? "",
    temperature: e.temperature ?? undefined,
    humidity: e.humidity ?? undefined,
  };
}

// ==================== BLOCKCHAIN STATS ====================

export function toStatsResponse(s: PrismaBlockchainStats): BlockchainStats {
  return {
    totalBlocks: s.totalBlocks,
    totalTransactions: s.totalTransactions,
    activeProducts: s.activeProducts,
    verifiedCertifications: s.verifiedCertifications,
    averageBlockTime: s.averageBlockTime,
    networkHashRate: s.networkHashRate,
    pendingTransactions: s.pendingTransactions,
    validatorsCount: s.validatorsCount,
  };
}
