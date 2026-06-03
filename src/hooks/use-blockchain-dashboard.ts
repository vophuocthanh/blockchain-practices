'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import type {
  Block,
  Transaction,
  Product,
  BlockchainStats,
  Validator,
  DashboardTab,
  SupplyChainAction,
} from '@/types/blockchain';
import {
  fetchValidators,
  fetchBlocks,
  fetchTransactions,
  fetchProducts,
  fetchBlockchainStats,
} from '@/lib/api-client';

export function useBlockchainDashboard() {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState<SupplyChainAction | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedBlock, setSelectedBlock] = useState<Block | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Data states
  const [stats, setStats] = useState<BlockchainStats | null>(null);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [validators, setValidators] = useState<Validator[]>([]);
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch all data on mount
  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        const [statsData, blocksData, productsData, validatorsData, txData] =
          await Promise.all([
            fetchBlockchainStats(),
            fetchBlocks(1, 100),
            fetchProducts({ limit: 100 }),
            fetchValidators(),
            fetchTransactions({ limit: 500 }),
          ]);

        if (cancelled) return;

        setStats(statsData);
        setBlocks(blocksData.data);
        setProducts(productsData.data);
        setValidators(validatorsData);
        setAllTransactions(txData.data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load data');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredTransactions = useMemo(() => {
    return allTransactions.filter((tx) => {
      const matchesSearch =
        !searchQuery ||
        tx.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.productId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (tx.data as unknown as Record<string, unknown>)?.responsibleParty
          ?.toString()
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        (tx.data as unknown as Record<string, unknown>)?.location
          ?.toString()
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      const matchesAction = actionFilter === 'ALL' || tx.action === actionFilter;
      const matchesStatus = statusFilter === 'ALL' || tx.status === statusFilter;

      return matchesSearch && matchesAction && matchesStatus;
    });
  }, [allTransactions, searchQuery, actionFilter, statusFilter]);

  const latestTransactions = useMemo(() => {
    return [...allTransactions].sort((a, b) => b.timestamp - a.timestamp).slice(0, 10);
  }, [allTransactions]);

  const handleSelectBlock = useCallback((block: Block) => {
    setSelectedBlock(block);
    setSelectedTransaction(null);
    setSelectedProduct(null);
  }, []);

  const handleSelectTransaction = useCallback((tx: Transaction) => {
    setSelectedTransaction(tx);
    setSelectedBlock(null);
    setSelectedProduct(null);
  }, []);

  const handleSelectProduct = useCallback((product: Product) => {
    setSelectedProduct(product);
    setSelectedBlock(null);
    setSelectedTransaction(null);
  }, []);

  const handleBack = useCallback(() => {
    setSelectedBlock(null);
    setSelectedTransaction(null);
    setSelectedProduct(null);
  }, []);

  return {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    actionFilter,
    setActionFilter,
    statusFilter,
    setStatusFilter,
    selectedBlock,
    selectedTransaction,
    selectedProduct,
    stats: stats ?? {
      totalBlocks: 0,
      totalTransactions: 0,
      activeProducts: 0,
      verifiedCertifications: 0,
      averageBlockTime: 0,
      networkHashRate: '0 H/s',
      pendingTransactions: 0,
      validatorsCount: 0,
    },
    blocks,
    products,
    validators,
    allTransactions,
    filteredTransactions,
    latestTransactions,
    handleSelectBlock,
    handleSelectTransaction,
    handleSelectProduct,
    handleBack,
    loading,
    error,
  };
}
