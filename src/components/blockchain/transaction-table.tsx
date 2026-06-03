'use client';

import type { Transaction } from '@/types/blockchain';
import type { SupplyChainAction } from '@/types/blockchain';
import { ACTION_LABELS } from '@/lib/blockchain-data';
import { TransactionRow } from './transaction-row';
import { Search, Filter, X } from 'lucide-react';
import { useCallback } from 'react';

interface TransactionTableProps {
  transactions: Transaction[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  actionFilter: SupplyChainAction | 'ALL';
  onActionFilterChange: (a: SupplyChainAction | 'ALL') => void;
  statusFilter: string;
  onStatusFilterChange: (s: string) => void;
  onSelectTransaction: (tx: Transaction) => void;
}

const ACTIONS: (SupplyChainAction | 'ALL')[] = [
  'ALL',
  'HARVEST',
  'PROCESS',
  'PACKAGE',
  'TRANSPORT',
  'STORE',
  'QUALITY_CHECK',
  'CERTIFY',
  'DELIVER',
  'RETAIL',
];

const STATUSES = ['ALL', 'success', 'pending', 'failed'];

const STATUS_LABELS: Record<string, string> = {
  ALL: 'Tất Cả',
  success: 'Thành Công',
  pending: 'Đang Xử Lý',
  failed: 'Thất Bại',
};

function TableHeader() {
  return (
    <thead>
      <tr className="border-b border-white/10">
        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Transaction Hash
        </th>
        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Hành Động
        </th>
        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Sản Phẩm
        </th>
        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Từ → Đến
        </th>
        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Bên Chịu Trách Nhiệm
        </th>
        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Vị Trí
        </th>
        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Thời Gian
        </th>
        <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Phí
        </th>
      </tr>
    </thead>
  );
}

export function TransactionTable({
  transactions,
  searchQuery,
  onSearchChange,
  actionFilter,
  onActionFilterChange,
  statusFilter,
  onStatusFilterChange,
  onSelectTransaction,
}: TransactionTableProps) {
  const handleClearFilters = useCallback(() => {
    onSearchChange('');
    onActionFilterChange('ALL');
    onStatusFilterChange('ALL');
  }, [onSearchChange, onActionFilterChange, onStatusFilterChange]);

  const hasFilters = searchQuery !== '' || actionFilter !== 'ALL' || statusFilter !== 'ALL';

  return (
    <div className="flex flex-col gap-4">
      {/* Filter Bar - Glass */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-xl">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm kiếm transaction, sản phẩm, bên tham gia..."
            className="w-full rounded-xl border border-white/10 bg-white/[0.05] py-2 pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 backdrop-blur-sm transition-colors focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/30"
          />
        </div>

        <select
          value={actionFilter}
          onChange={(e) => onActionFilterChange(e.target.value as SupplyChainAction | 'ALL')}
          className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-sm text-white backdrop-blur-sm transition-colors focus:border-emerald-500/50 focus:outline-none"
        >
          {ACTIONS.map((a) => (
            <option key={a} value={a} className="bg-zinc-900 text-white">
              {a === 'ALL' ? 'Tất Cả Hành Động' : ACTION_LABELS[a]}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-sm text-white backdrop-blur-sm transition-colors focus:border-emerald-500/50 focus:outline-none"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s} className="bg-zinc-900 text-white">
              {STATUS_LABELS[s]} Trạng Thái
            </option>
          ))}
        </select>

        {hasFilters ? (
          <button
            type="button"
            onClick={handleClearFilters}
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-sm text-zinc-400 backdrop-blur-sm transition-colors hover:text-white hover:border-white/20"
          >
            <X className="size-3.5" />
            Xóa lọc
          </button>
        ) : null}
      </div>

      {/* Table - Glass */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl">
        <table className="w-full">
          <TableHeader />
          <tbody>
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Filter className="size-8 text-zinc-600" />
                    <p className="text-sm text-zinc-500">Không tìm thấy giao dịch nào phù hợp</p>
                  </div>
                </td>
              </tr>
            ) : (
              transactions.map((tx) => (
                <TransactionRow key={tx.id} transaction={tx} onClick={onSelectTransaction} />
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="text-xs text-zinc-500 px-2">
        Hiển thị {transactions.length} giao dịch
      </div>
    </div>
  );
}
