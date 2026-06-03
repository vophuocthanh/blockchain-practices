'use client';

import type { Block } from '@/types/blockchain';
import { STATUS_COLORS } from '@/lib/blockchain-data';
import { cn } from '@/lib/utils';
import { ArrowLeft, CheckCircle2, Clock, Hash, Link, Cpu, FileDigit, Zap, Database } from 'lucide-react';
import { FormattedTime } from './formatted-time';

interface BlockDetailProps {
  block: Block;
  onBack: () => void;
}

export function BlockDetail({ block, onBack }: BlockDetailProps) {
  const statusLabel =
    block.status === 'confirmed'
      ? 'Đã Xác Nhận'
      : block.status === 'pending'
        ? 'Đang Chờ'
        : 'Bị Từ Chối';

  return (
    <div className="flex flex-col gap-6">
      {/* Back button */}
      <button
        type="button"
        onClick={onBack}
        className="flex w-fit items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-zinc-400 backdrop-blur-xl transition-all hover:text-white hover:border-emerald-500/30"
      >
        <ArrowLeft className="size-4" />
        Quay lại danh sách
      </button>

      {/* Block Header - Glass Card */}
      <div className="rounded-2xl border border-emerald-500/20 bg-white/[0.03] p-6 backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-500/10 ring-1 ring-emerald-500/20">
              <FileDigit className="size-7 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold text-white">Block #{block.index.toLocaleString()}</h2>
                <span
                  className={cn(
                    'inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold',
                    STATUS_COLORS[block.status],
                  )}
                >
                  {statusLabel}
                </span>
              </div>
              <p className="mt-1 text-sm text-zinc-400">
                Được xác thực bởi <span className="text-emerald-400 font-medium">{block.validator}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Block Details Grid */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Hash Info */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-300">
            <Hash className="size-4 text-emerald-400" />
            Thông Tin Hash
          </h3>
          <div className="space-y-3">
            <DetailRow label="Block Hash" value={block.hash} mono />
            <DetailRow label="Previous Hash" value={block.previousHash} mono />
            <DetailRow label="Merkle Root" value={block.merkleRoot} mono />
          </div>
        </div>

        {/* Mining Info */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-300">
            <Cpu className="size-4 text-emerald-400" />
            Thông Tin Đào/Ký
          </h3>
          <div className="space-y-3">
            <DetailRow label="Validator" value={block.validator} />
            <DetailRow label="Nonce" value={block.nonce.toLocaleString()} mono />
            <DetailRow label="Timestamp" value={<FormattedTime timestamp={block.timestamp} variant="datetime" className="font-mono" />} />
          </div>
        </div>

        {/* Transaction Info */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-300">
            <Zap className="size-4 text-emerald-400" />
            Giao Dịch
          </h3>
          <div className="space-y-3">
            <DetailRow label="Số lượng giao dịch" value={block.transactionCount.toString()} />
            <DetailRow label="Gas Used" value={`${block.gasUsed.toLocaleString()} / ${block.gasLimit.toLocaleString()}`} />
          </div>
          {/* Progress bar for gas */}
          <div className="mt-3 h-1.5 w-full rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400"
              style={{ width: `${(block.gasUsed / block.gasLimit) * 100}%` }}
            />
          </div>
        </div>

        {/* Size & Link */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-300">
            <Database className="size-4 text-emerald-400" />
            Thông Tin Khác
          </h3>
          <div className="space-y-3">
            <DetailRow label="Kích thước Block" value={`${(block.size / 1024).toFixed(1)} KB`} />
            <DetailRow
              label="Liên kết trước"
              value={
                <span className="flex items-center gap-1.5">
                  <Link className="size-3 text-emerald-400" />
                  <span className="font-mono text-emerald-400">Block #{block.index - 1}</span>
                </span>
              }
            />
            <DetailRow
              label="Trạng thái đồng thuận"
              value={
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="size-3.5" />
                  Đã đạt đồng thuận (4/4 validators)
                </span>
              }
            />
          </div>
        </div>
      </div>

      {/* Transactions List in Block */}
      {block.transactions.length > 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-300">
            <Zap className="size-4 text-emerald-400" />
            Giao Dịch Trong Block ({block.transactions.length})
          </h3>
          <div className="space-y-2">
            {block.transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3 backdrop-blur-sm"
              >
                <span className="font-mono text-xs text-emerald-400">{tx.id}</span>
                <span className="text-xs text-zinc-500">{tx.action}</span>
                <span
                  className={cn(
                    'inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium',
                    STATUS_COLORS[tx.status],
                  )}
                >
                  {tx.status === 'success' ? 'Thành Công' : tx.status === 'pending' ? 'Đang Xử Lý' : 'Thất Bại'}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function DetailRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-xs text-zinc-500 shrink-0">{label}</span>
      <span
        className={cn(
          'text-xs font-medium text-zinc-200 text-right break-all',
          mono && 'font-mono text-zinc-400',
        )}
      >
        {value}
      </span>
    </div>
  );
}
