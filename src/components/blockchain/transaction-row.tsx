'use client';

import type { Transaction } from '@/types/blockchain';
import { STATUS_COLORS, ACTION_LABELS } from '@/lib/blockchain-data';
import { cn } from '@/lib/utils';
import { ArrowRight, Clock, MapPin, User } from 'lucide-react';
import { FormattedTime } from './formatted-time';

interface TransactionRowProps {
  transaction: Transaction;
  onClick: (tx: Transaction) => void;
}

function truncateAddress(addr: string): string {
  return `${addr.slice(0, 10)}...${addr.slice(-4)}`;
}

export function TransactionRow({ transaction: tx, onClick }: TransactionRowProps) {
  const statusLabel =
    tx.status === 'success' ? 'Thành Công' : tx.status === 'pending' ? 'Đang Xử Lý' : 'Thất Bại';

  return (
    <tr
      onClick={() => onClick(tx)}
      className="cursor-pointer border-b border-zinc-800 transition-colors hover:bg-zinc-800/50"
    >
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-emerald-400">
            {tx.id.slice(0, 12)}...
          </span>
          <span
            className={cn(
              'inline-flex items-center rounded-full border px-1.5 py-0.5 text-[10px] font-medium',
              STATUS_COLORS[tx.status],
            )}
          >
            {statusLabel}
          </span>
        </div>
      </td>
      <td className="px-4 py-3">
        <span className="inline-flex items-center rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-400">
          {ACTION_LABELS[tx.action] ?? tx.action}
        </span>
      </td>
      <td className="px-4 py-3">
        <span className="text-xs font-medium text-white">{tx.productId}</span>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5 text-xs text-zinc-400">
          <span className="font-mono">{truncateAddress(tx.from)}</span>
          <ArrowRight className="size-3 text-zinc-500" />
          <span className="font-mono">{truncateAddress(tx.to)}</span>
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5">
          <User className="size-3 text-zinc-500" />
          <span className="text-xs text-zinc-400">{tx.data.responsibleParty}</span>
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5">
          <MapPin className="size-3 text-zinc-500" />
          <span className="text-xs text-zinc-500 max-w-[200px] truncate block">
            {tx.data.location}
          </span>
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5">
          <Clock className="size-3 text-zinc-500" />
          <FormattedTime timestamp={tx.timestamp} variant="relative" className="text-xs text-zinc-500" />
        </div>
      </td>
      <td className="px-4 py-3 text-right">
        <span className="text-xs font-mono text-zinc-500">{tx.fee.toFixed(4)} ETH</span>
      </td>
    </tr>
  );
}
