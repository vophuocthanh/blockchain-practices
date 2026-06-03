'use client';

import type { Product, SupplyChainAction } from '@/types/blockchain';
import { ACTION_LABELS, CATEGORY_LABELS } from '@/lib/blockchain-data';
import { ArrowLeft, CheckCircle2, Clock, MapPin, User, Thermometer, Droplets, Shield, Package, Sprout } from 'lucide-react';
import { FormattedTime } from './formatted-time';

interface ProductTraceabilityProps {
  product: Product;
  onBack: () => void;
}

const ACTION_ICONS: Record<SupplyChainAction, typeof Sprout> = {
  HARVEST: Sprout,
  PROCESS: Package,
  PACKAGE: Package,
  TRANSPORT: Package,
  STORE: Package,
  QUALITY_CHECK: Shield,
  CERTIFY: Shield,
  DELIVER: Package,
  RETAIL: Package,
};

export function ProductTraceability({ product, onBack }: ProductTraceabilityProps) {
  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        onClick={onBack}
        className="flex w-fit items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-zinc-400 backdrop-blur-xl transition-all hover:text-white hover:border-emerald-500/30"
      >
        <ArrowLeft className="size-4" />
        Quay lại danh sách sản phẩm
      </button>

      {/* Product Header - Glass */}
      <div className="rounded-2xl border border-emerald-500/20 bg-white/[0.03] p-6 backdrop-blur-xl">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 text-3xl">
              {getProductEmoji(product.category)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{product.name}</h2>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-zinc-400">
                <span className="inline-flex items-center gap-1">
                  <span className="text-zinc-500">Danh mục:</span>
                  <span className="font-medium text-emerald-400">
                    {CATEGORY_LABELS[product.category]}
                  </span>
                </span>
                <span className="text-zinc-600">·</span>
                <span>ID: <span className="font-mono text-emerald-400">{product.id}</span></span>
                <span className="text-zinc-600">·</span>
                <span>Điểm chất lượng: <span className="font-bold text-amber-400">{product.qualityScore}/100</span></span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
              {ACTION_LABELS[product.currentStatus]}
            </span>
          </div>
        </div>
      </div>

      {/* Info Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <InfoCard
          icon={<MapPin className="size-4 text-emerald-400" />}
          label="Xuất Xứ"
          value={product.origin}
        />
        <InfoCard
          icon={<User className="size-4 text-emerald-400" />}
          label="Nông Trại"
          value={product.farmName}
        />
        <InfoCard
          icon={<Package className="size-4 text-emerald-400" />}
          label="Người Nắm Giữ Hiện Tại"
          value={product.currentHolder}
        />
        <InfoCard
          icon={<Shield className="size-4 text-emerald-400" />}
          label="Chứng Nhận"
          value={`${product.certifications.length} chứng nhận`}
        />
      </div>

      {/* Certifications */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-300">
          <Shield className="size-4 text-emerald-400" />
          Chứng Nhận Đạt Được
        </h3>
        <div className="flex flex-wrap gap-2">
          {product.certifications.map((cert) => (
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

      {/* Supply Chain Timeline */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
        <h3 className="mb-6 flex items-center gap-2 text-sm font-semibold text-zinc-300">
          <Clock className="size-4 text-emerald-400" />
          Hành Trình Chuỗi Cung Ứng ({product.supplyChain.length} bước)
        </h3>

        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-[19px] top-2 bottom-2 w-px bg-gradient-to-b from-emerald-500/50 via-emerald-500/20 to-transparent" />

          <div className="flex flex-col gap-6">
            {product.supplyChain.map((event, idx) => {
              const Icon = ACTION_ICONS[event.action] ?? Package;
              const isLast = idx === product.supplyChain.length - 1;

              return (
                <div key={event.step} className="relative flex gap-4 pl-10">
                  {/* Timeline dot */}
                  <div
                    className={`absolute left-[12px] top-1 flex size-[15px] items-center justify-center rounded-full border-2 ${event.verified
                      ? 'border-emerald-400 bg-emerald-500/20'
                      : 'border-amber-400 bg-amber-500/20'
                      }`}
                  >
                    {event.verified ? (
                      <CheckCircle2 className="size-2.5 text-emerald-400" />
                    ) : (
                      <Clock className="size-2.5 text-amber-400" />
                    )}
                  </div>

                  {/* Event Card */}
                  <div
                    className={`flex-1 rounded-xl border p-4 backdrop-blur-sm transition-all ${isLast && !event.verified
                      ? 'border-amber-500/20 bg-amber-500/[0.03]'
                      : 'border-white/5 bg-white/[0.02]'
                      }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <Icon className="size-4 text-emerald-400" />
                        <span className="text-xs font-semibold text-emerald-400">
                          {ACTION_LABELS[event.action]}
                        </span>
                        <span className="text-[10px] text-zinc-500">
                          Bước {event.step}
                        </span>
                      </div>
                      <span className="text-[10px] text-zinc-500">
                        <FormattedTime timestamp={event.timestamp} variant="datetime" />
                      </span>
                    </div>

                    <p className="text-sm text-zinc-300 mb-2">{event.notes}</p>

                    <div className="flex flex-wrap gap-3 text-[10px] text-zinc-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="size-3" />
                        {event.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="size-3" />
                        {event.responsibleParty}
                      </span>
                      {event.temperature != null ? (
                        <span className="flex items-center gap-1">
                          <Thermometer className="size-3" />
                          {event.temperature}°C
                        </span>
                      ) : null}
                      {event.humidity != null ? (
                        <span className="flex items-center gap-1">
                          <Droplets className="size-3" />
                          {event.humidity}%
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-2 flex items-center gap-2 text-[10px]">
                      <span className="text-zinc-600">TX:</span>
                      <span className="font-mono text-emerald-500">
                        {event.transactionHash.slice(0, 16)}...
                      </span>
                      <span className="text-zinc-600">Block #{event.blockIndex}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Blockchain Info */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-300">
          <Shield className="size-4 text-emerald-400" />
          Thông Tin Blockchain
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-4 py-2.5">
            <span className="text-xs text-zinc-500">Product Hash</span>
            <span className="font-mono text-xs text-emerald-400">
              {product.blockchainHash.slice(0, 16)}...
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-4 py-2.5">
            <span className="text-xs text-zinc-500">Tổng giao dịch</span>
            <span className="text-xs font-semibold text-white">{product.totalTransactions}</span>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-4 py-2.5">
            <span className="text-xs text-zinc-500">Ngày thu hoạch</span>
            <span className="text-xs text-zinc-300">
              <FormattedTime timestamp={product.harvestDate} variant="date" />
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-4 py-2.5">
            <span className="text-xs text-zinc-500">Dự kiến giao</span>
            <span className="text-xs text-zinc-300">
              <FormattedTime timestamp={product.estimatedDelivery} variant="date" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-xl">
      <div className="mb-2 flex items-center gap-2">
        {icon}
        <span className="text-[10px] uppercase tracking-wider text-zinc-500">{label}</span>
      </div>
      <p className="text-sm font-medium text-white">{value}</p>
    </div>
  );
}

function getProductEmoji(category: string): string {
  const emojis: Record<string, string> = {
    RICE: '🌾',
    COFFEE: '☕',
    TEA: '🍵',
    FRUIT: '🥭',
    VEGETABLE: '🥬',
    SEAFOOD: '🐟',
    LIVESTOCK: '🐄',
    DAIRY: '🥛',
  };
  return emojis[category] ?? '📦';
}
