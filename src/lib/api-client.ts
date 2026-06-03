import type {
  Block,
  Transaction,
  Product,
  BlockchainStats,
  Validator,
} from "@/types/blockchain";

const BASE_URL = "/api";

async function fetchJSON<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

// ==================== VALIDATORS ====================

export async function fetchValidators(): Promise<Validator[]> {
  return fetchJSON<Validator[]>(`${BASE_URL}/validators`);
}

export async function fetchValidator(id: string): Promise<Validator> {
  return fetchJSON<Validator>(`${BASE_URL}/validators/${id}`);
}

// ==================== BLOCKS ====================

export async function fetchBlocks(
  page = 1,
  limit = 10
): Promise<{ data: Block[]; pagination: { total: number } }> {
  return fetchJSON(`${BASE_URL}/blocks?page=${page}&limit=${limit}`);
}

export async function fetchBlock(index: number): Promise<Block> {
  return fetchJSON<Block>(`${BASE_URL}/blocks/${index}`);
}

// ==================== TRANSACTIONS ====================

export async function fetchTransactions(params?: {
  page?: number;
  limit?: number;
  blockIndex?: number;
  productId?: string;
  action?: string;
  status?: string;
}): Promise<{ data: Transaction[]; pagination: { total: number } }> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.blockIndex) searchParams.set("blockIndex", String(params.blockIndex));
  if (params?.productId) searchParams.set("productId", params.productId);
  if (params?.action) searchParams.set("action", params.action);
  if (params?.status) searchParams.set("status", params.status);

  const qs = searchParams.toString();
  return fetchJSON(`${BASE_URL}/transactions${qs ? `?${qs}` : ""}`);
}

export async function fetchTransaction(id: string): Promise<Transaction> {
  return fetchJSON<Transaction>(`${BASE_URL}/transactions/${id}`);
}

// ==================== PRODUCTS ====================

export async function fetchProducts(params?: {
  page?: number;
  limit?: number;
  category?: string;
  status?: string;
  search?: string;
}): Promise<{ data: Product[]; pagination: { total: number } }> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.category) searchParams.set("category", params.category);
  if (params?.status) searchParams.set("status", params.status);
  if (params?.search) searchParams.set("search", params.search);

  const qs = searchParams.toString();
  return fetchJSON(`${BASE_URL}/products${qs ? `?${qs}` : ""}`);
}

export async function fetchProduct(id: string): Promise<Product> {
  return fetchJSON<Product>(`${BASE_URL}/products/${id}`);
}

// ==================== BLOCKCHAIN STATS ====================

export async function fetchBlockchainStats(): Promise<BlockchainStats> {
  return fetchJSON<BlockchainStats>(`${BASE_URL}/blockchain-stats`);
}
