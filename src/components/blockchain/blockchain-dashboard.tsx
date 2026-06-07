'use client';

import { useBlockchainDashboard } from '@/hooks/use-blockchain-dashboard';
import { cn } from '@/lib/utils';
import type { DashboardTab } from '@/types/blockchain';
import {
  Blocks,
  Bot,
  FileCode,
  GitFork,
  LayoutDashboard,
  Leaf,
  Package,
  Shield,
} from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { AIAgent } from './ai-agent';
import { BlockDetail } from './block-detail';
import { BlockList } from './block-list';
import { BlockchainStatCards } from './blockchain-stat-cards';
import { FormattedTime } from './formatted-time';
import { ProductList } from './product-list';
import { ProductTraceability } from './product-traceability';
import { SmartContractPanel } from './smart-contract-panel';
import { TransactionDetail } from './transaction-detail';
import { TransactionTable } from './transaction-table';
import { ValidatorList } from './validator-list';
import { WalletButton } from './wallet-button';

let nowSnapshot = Date.now();

function useNow(): number {
  return useSyncExternalStore(
    (onStoreChange) => {
      const id = setInterval(() => {
        nowSnapshot = Date.now();
        onStoreChange();
      }, 1000);
      return () => clearInterval(id);
    },
    () => nowSnapshot,
    () => 0
  );
}

const TABS: { key: DashboardTab; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'overview', label: 'Tổng Quan', icon: LayoutDashboard },
  { key: 'blocks', label: 'Khối (Blocks)', icon: Blocks },
  { key: 'transactions', label: 'Giao Dịch', icon: GitFork },
  { key: 'products', label: 'Sản Phẩm', icon: Package },
  { key: 'validators', label: 'Validators', icon: Shield },
  { key: 'smart-contracts', label: 'Contracts', icon: FileCode },
  { key: 'ai-agent', label: 'AI Agent', icon: Bot },
];

export function BlockchainDashboard() {
  const {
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
    stats,
    blocks,
    products,
    validators,
    filteredTransactions,
    latestTransactions,
    handleSelectBlock,
    handleSelectTransaction,
    handleSelectProduct,
    handleBack,
    loading,
    error,
  } = useBlockchainDashboard();

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="size-10 animate-spin rounded-full border-4 border-emerald-500/30 border-t-emerald-400" />
          <p className="text-zinc-400 text-sm">Đang tải dữ liệu từ blockchain...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="flex size-12 items-center justify-center rounded-full bg-red-500/10">
            <span className="text-red-400 text-2xl">⚠</span>
          </div>
          <p className="text-red-400 text-sm">Lỗi tải dữ liệu: {error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-lg bg-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-700 transition"
          >
            Thử lại
          </button>
        </div>
      );
    }

    if (selectedBlock) {
      return <BlockDetail block={selectedBlock} onBack={handleBack} />;
    }
    if (selectedTransaction) {
      return <TransactionDetail transaction={selectedTransaction} onBack={handleBack} />;
    }
    if (selectedProduct) {
      return <ProductTraceability product={selectedProduct} onBack={handleBack} />;
    }

    switch (activeTab) {
      case 'overview':
        return <OverviewTab stats={stats} blocks={blocks} transactions={latestTransactions} onSelectBlock={handleSelectBlock} onSelectTransaction={handleSelectTransaction} />;
      case 'blocks':
        return <BlockList blocks={blocks} onSelectBlock={handleSelectBlock} />;
      case 'transactions':
        return (
          <TransactionTable
            transactions={filteredTransactions}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            actionFilter={actionFilter}
            onActionFilterChange={setActionFilter}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            onSelectTransaction={handleSelectTransaction}
          />
        );
      case 'products':
        return <ProductList products={products} onSelectProduct={handleSelectProduct} />;
      case 'validators':
        return <ValidatorList validators={validators} />;
      case 'ai-agent':
        return <AIAgent />;
      case 'smart-contracts':
        return <SmartContractPanel />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Fixed Header + Tabs - Glassmorphism */}
      <div className="fixed top-0 inset-x-0 z-50 backdrop-blur-2xl bg-black/60 border-b border-white/6 shadow-lg shadow-black/30">
        <Header />

        {/* Tab Navigation */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="flex gap-1 overflow-x-auto">
            {TABS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  handleBack();
                  setActiveTab(key);
                }}
                className={cn(
                  'flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-all',
                  activeTab === key && !selectedBlock && !selectedTransaction && !selectedProduct
                    ? 'border-emerald-400 text-emerald-400'
                    : 'border-transparent text-zinc-500 hover:text-zinc-300',
                )}
              >
                <Icon className="size-4" />
                {label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content - offset for fixed header */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 pt-35.25 pb-6 sm:px-6 lg:px-8">
        {renderContent()}
      </main>
    </div>
  );
}

function Header() {
  const now = useNow();
  return (
    <header className="relative overflow-hidden">
      {/* Glass light streaks */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 size-80 rounded-full bg-emerald-500/5 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 size-60 rounded-full bg-emerald-500/5 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-linear-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-500/20">
              <Leaf className="size-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">AgriChain Blockchain</h1>
              <p className="text-xs text-zinc-500">Nền tảng truy xuất nguồn gốc nông sản minh bạch</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <FormattedTime
              timestamp={now}
              variant="datetime"
              className="hidden sm:block text-xs text-zinc-500 font-mono"
            />
            <div className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-3 py-1.5">
              <div className="size-2 rounded-full bg-emerald-400 animate-pulse shadow-lg shadow-emerald-400/50" />
              <span className="text-xs font-medium text-emerald-400">Mạng Lưới Hoạt Động</span>
            </div>
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 backdrop-blur-sm">
              <span className="text-xs text-zinc-400">Block:</span>
              <span className="text-xs font-mono font-semibold text-white">#1,050</span>
            </div>
            <WalletButton />
          </div>
        </div>
      </div>
    </header>
  );
}

function OverviewTab({
  stats,
  blocks,
  transactions,
  onSelectBlock,
  onSelectTransaction,
}: {
  stats: import('@/types/blockchain').BlockchainStats;
  blocks: import('@/types/blockchain').Block[];
  transactions: import('@/types/blockchain').Transaction[];
  onSelectBlock: (b: import('@/types/blockchain').Block) => void;
  onSelectTransaction: (tx: import('@/types/blockchain').Transaction) => void;
}) {
  return (
    <div className="flex flex-col gap-8">
      {/* Stats */}
      <section>
        <BlockchainStatCards stats={stats} />
      </section>

      {/* Latest Blocks */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <Blocks className="size-4 text-emerald-400" />
            Khối Mới Nhất
          </h2>
          <span className="text-xs text-zinc-500">Hiển thị {blocks.length} khối gần nhất</span>
        </div>
        <BlockList blocks={blocks.slice(0, 3)} onSelectBlock={onSelectBlock} />
      </section>

      {/* Latest Transactions */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <GitFork className="size-4 text-emerald-400" />
            Giao Dịch Mới Nhất
          </h2>
          <span className="text-xs text-zinc-500">{transactions.length} giao dịch gần đây</span>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-400">TX Hash</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-400">Hành Động</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-400">Sản Phẩm</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-400">Bên Tham Gia</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-400">Thời Gian</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr
                  key={tx.id}
                  onClick={() => onSelectTransaction(tx)}
                  className="cursor-pointer border-b border-white/5 transition-colors hover:bg-white/[0.03]"
                >
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-emerald-400">{tx.id.slice(0, 14)}...</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                      {tx.action}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-white">{tx.productId}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-zinc-400">{tx.data.responsibleParty}</span>
                  </td>
                  <td className="px-4 py-3">
                    <FormattedTime timestamp={tx.timestamp} variant="time" className="text-xs text-zinc-500" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
