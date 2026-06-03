'use client';

import type { Transaction } from '@/types/blockchain';
import { STATUS_COLORS, ACTION_LABELS } from '@/lib/blockchain-data';
import { cn } from '@/lib/utils';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  User,
  Thermometer,
  Droplets,
  Package,
  Shield,
  Hash,
  FileDigit,
  Receipt,
} from 'lucide-react';
import { FormattedTime } from './formatted-time';

interface TransactionDetailProps {
  transaction: Transaction;
  onBack: () => void;
}

export function TransactionDetail({ transaction: tx, onBack }: TransactionDetailProps) {
  const statusLabel =
    tx.status === 'success' ? 'Thành Công' : tx.status === 'pending' ? 'Đang Xử Lý' : 'Thất Bại';

  const StatusIcon = tx.status === 'success' ? CheckCircle2 : tx.status === 'failed' ? XCircle : Clock;

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        onClick={onBack}
        className="flex w-fit items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-zinc-400 backdrop-blur-xl transition-all hover:text-white hover:border-emerald-500/30"
      >
        <ArrowLeft className="size-4" />
        Quay lại
      </button>

      {/* Header */}
      <div
        className={cn(
          'rounded-2xl border p-6 backdrop-blur-xl',
          tx.status === 'success'
            ? 'border-emerald-500/20 bg-emerald-500/[0.03]'
            : tx.status === 'failed'
              ? 'border-red-500/20 bg-red-500/[0.03]'
              : 'border-amber-500/20 bg-amber-500/[0.03]',
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className={cn(
                'flex size-14 items-center justify-center rounded-2xl ring-1',
                tx.status === 'success'
                  ? 'bg-emerald-500/10 ring-emerald-500/20'
                  : tx.status === 'failed'
                    ? 'bg-red-500/10 ring-red-500/20'
                    : 'bg-amber-500/10 ring-amber-500/20',
              )}
            >
              <Receipt
                className={cn(
                  'size-7',
                  tx.status === 'success'
                    ? 'text-emerald-400'
                    : tx.status === 'failed'
                      ? 'text-red-400'
                      : 'text-amber-400',
                )}
              />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-white font-mono">{tx.id}</h2>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold',
                    STATUS_COLORS[tx.status],
                  )}
                >
                  <StatusIcon className="size-3" />
                  {statusLabel}
                </span>
              </div>
              <p className="mt-1 text-sm text-zinc-400">
                Block #{tx.blockIndex} ·{' '}
                <FormattedTime timestamp={tx.timestamp} variant="datetime" />
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Action & Product */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-300">
            <Package className="size-4 text-emerald-400" />
            Hành Động & Sản Phẩm
          </h3>
          <div className="space-y-3">
            <DetailRow
              label="Hành động"
              value={
                <span className="inline-flex items-center rounded-md bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400">
                  {ACTION_LABELS[tx.action] ?? tx.action}
                </span>
              }
            />
            <DetailRow label="Sản phẩm" value={tx.productId} mono />
            <DetailRow label="Số lượng" value={`${tx.data.quantity.toLocaleString()} ${tx.data.unit}`} />
            {tx.data.qualityGrade ? (
              <DetailRow
                label="Hạng chất lượng"
                value={
                  <span className="inline-flex items-center rounded-md bg-amber-500/10 px-2 py-1 text-xs font-medium text-amber-400">
                    {tx.data.qualityGrade}
                  </span>
                }
              />
            ) : null}
          </div>
        </div>

        {/* Participants */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-300">
            <User className="size-4 text-emerald-400" />
            Bên Tham Gia
          </h3>
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
              <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-500/10">
                <ArrowRight className="size-4 -rotate-45 text-emerald-400" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-zinc-500">Từ (Người gửi)</span>
                <p className="font-mono text-xs text-white">{tx.from}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
              <div className="flex size-9 items-center justify-center rounded-lg bg-blue-500/10">
                <ArrowRight className="size-4 -rotate-[135deg] text-blue-400" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider text-zinc-500">Đến (Người nhận)</span>
                <p className="font-mono text-xs text-white">{tx.to}</p>
              </div>
            </div>
            <DetailRow label="Bên chịu trách nhiệm" value={tx.data.responsibleParty} />
          </div>
        </div>

        {/* Location & Environment */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-300">
            <MapPin className="size-4 text-emerald-400" />
            Vị Trí & Môi Trường
          </h3>
          <div className="space-y-3">
            <DetailRow label="Vị trí" value={tx.data.location} />
            {tx.data.temperature != null ? (
              <DetailRow
                label="Nhiệt độ"
                value={
                  <span className="flex items-center gap-1.5">
                    <Thermometer className="size-3 text-orange-400" />
                    {tx.data.temperature}°C
                  </span>
                }
              />
            ) : null}
            {tx.data.humidity != null ? (
              <DetailRow
                label="Độ ẩm"
                value={
                  <span className="flex items-center gap-1.5">
                    <Droplets className="size-3 text-blue-400" />
                    {tx.data.humidity}%
                  </span>
                }
              />
            ) : null}
          </div>
        </div>

        {/* Verification */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-300">
            <Shield className="size-4 text-emerald-400" />
            Xác Thực Blockchain
          </h3>
          <div className="space-y-3">
            <DetailRow label="Transaction Hash" value={tx.hash} mono />
            <DetailRow label="Block" value={`#${tx.blockIndex}`} mono />
            <DetailRow label="Phí giao dịch" value={`${tx.fee.toFixed(4)} ETH`} mono />
            <DetailRow
              label="Chữ ký"
              value={
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-3 text-emerald-400" />
                  <span className="font-mono text-xs text-emerald-400">
                    {tx.signature.slice(0, 20)}...
                  </span>
                </span>
              }
            />
          </div>
        </div>
      </div>

      {/* Certifications */}
      {tx.data.certifications && tx.data.certifications.length > 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-300">
            <Shield className="size-4 text-emerald-400" />
            Chứng Nhận
          </h3>
          <div className="flex flex-wrap gap-2">
            {tx.data.certifications.map((cert) => (
              <span
                key={cert}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-3 py-1.5 text-xs font-medium text-emerald-400"
              >
                <CheckCircle2 className="size-3" />
                {cert}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {/* Notes */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-300">
          <FileDigit className="size-4 text-emerald-400" />
          Ghi Chú
        </h3>
        <p className="text-sm leading-relaxed text-zinc-400">{tx.data.notes}</p>
      </div>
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
    <div className="flex items-start justify-between gap-4">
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
