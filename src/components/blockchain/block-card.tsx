'use client';

import type { Block } from '@/types/blockchain';
import { STATUS_COLORS } from '@/lib/blockchain-data';
import { cn } from '@/lib/utils';
import { Clock, Hash, Link, User, Zap, FileDigit } from 'lucide-react';
import { FormattedTime } from './formatted-time';

interface BlockCardProps {
  block: Block;
  onClick: (block: Block) => void;
}

function truncateHash(hash: string): string {
  return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
}

export function BlockCard({ block, onClick }: BlockCardProps) {
  const statusLabel =
    block.status === 'confirmed'
      ? 'Đã Xác Nhận'
      : block.status === 'pending'
        ? 'Đang Chờ'
        : 'Bị Từ Chối';

  return (
    <button
      type="button"
      onClick={() => onClick(block)}
      className="w-full rounded-xl border border-zinc-800 bg-zinc-900/80 p-5 text-left backdrop-blur-sm transition-all hover:border-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/5"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-500/10">
            <FileDigit className="size-5 text-emerald-400" />
          </div>
          <div>
            <span className="text-sm font-semibold text-white">
              Block #{block.index.toLocaleString()}
            </span>
            <span
              className={cn(
                'ml-2 inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium',
                STATUS_COLORS[block.status],
              )}
            >
              {statusLabel}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        <div className="flex items-center gap-1.5">
          <Hash className="size-3 text-zinc-500" />
          <span className="text-xs text-zinc-400">{truncateHash(block.hash)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Link className="size-3 text-zinc-500" />
          <span className="text-xs text-zinc-400">{truncateHash(block.previousHash)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <User className="size-3 text-zinc-500" />
          <span className="text-xs text-zinc-400">{block.validator}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Zap className="size-3 text-zinc-500" />
          <span className="text-xs text-zinc-400">{block.transactionCount} giao dịch</span>
        </div>
        <div className="flex items-center gap-1.5 col-span-2">
          <Clock className="size-3 text-zinc-500" />
          <FormattedTime timestamp={block.timestamp} variant="relative" className="text-xs text-zinc-500" />
        </div>
      </div>
    </button>
  );
}
