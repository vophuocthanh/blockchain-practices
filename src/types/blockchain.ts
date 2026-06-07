export interface Block {
  index: number;
  timestamp: number;
  hash: string;
  previousHash: string;
  nonce: number;
  validator: string;
  transactionCount: number;
  transactions: Transaction[];
  merkleRoot: string;
  status: BlockStatus;
  size: number;
  gasUsed: number;
  gasLimit: number;
}

export type BlockStatus = 'confirmed' | 'pending' | 'rejected';

export interface Transaction {
  id: string;
  blockIndex: number;
  timestamp: number;
  from: string;
  to: string;
  productId: string;
  action: SupplyChainAction;
  data: TransactionData;
  hash: string;
  status: TransactionStatus;
  signature: string;
  fee: number;
}

export type TransactionStatus = 'success' | 'pending' | 'failed';

export type SupplyChainAction =
  | 'HARVEST'
  | 'PROCESS'
  | 'PACKAGE'
  | 'TRANSPORT'
  | 'STORE'
  | 'QUALITY_CHECK'
  | 'CERTIFY'
  | 'DELIVER'
  | 'RETAIL';

export interface TransactionData {
  location: string;
  responsibleParty: string;
  notes: string;
  temperature?: number;
  humidity?: number;
  quantity: number;
  unit: string;
  qualityGrade?: 'A' | 'B' | 'C' | 'PREMIUM';
  certifications?: string[];
  attachments?: string[];
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  origin: string;
  farmName: string;
  farmerId: string;
  harvestDate: number;
  currentStatus: SupplyChainAction;
  totalTransactions: number;
  qualityScore: number;
  certifications: string[];
  blockchainHash: string;
  currentHolder: string;
  estimatedDelivery: number;
  imageUrl: string;
  supplyChain: SupplyChainEvent[];
}

export type ProductCategory =
  | 'RICE'
  | 'COFFEE'
  | 'TEA'
  | 'FRUIT'
  | 'VEGETABLE'
  | 'SEAFOOD'
  | 'LIVESTOCK'
  | 'DAIRY';

export interface SupplyChainEvent {
  step: number;
  action: SupplyChainAction;
  timestamp: number;
  location: string;
  responsibleParty: string;
  transactionHash: string;
  blockIndex: number;
  verified: boolean;
  notes: string;
  temperature?: number;
  humidity?: number;
}

export interface BlockchainStats {
  totalBlocks: number;
  totalTransactions: number;
  activeProducts: number;
  verifiedCertifications: number;
  averageBlockTime: number;
  networkHashRate: string;
  pendingTransactions: number;
  validatorsCount: number;
}

export interface Validator {
  id: string;
  name: string;
  address: string;
  stake: number;
  blocksValidated: number;
  uptime: number;
  reputation: number;
  status: 'active' | 'inactive' | 'slashed';
}

export type DashboardTab = 'overview' | 'blocks' | 'transactions' | 'products' | 'validators' | 'ai-agent' | 'smart-contracts';

export type RequestState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string };
