'use client';

import type { Product } from '@/types/blockchain';
import { CATEGORY_LABELS, ACTION_LABELS } from '@/lib/blockchain-data';
import { MapPin, User, Star, Shield, ArrowRight } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onClick: (product: Product) => void;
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

export function ProductCard({ product, onClick }: ProductCardProps) {
  return (
    <button
      type="button"
      onClick={() => onClick(product)}
      className="w-full rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-left backdrop-blur-xl transition-all hover:border-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/5"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 text-2xl">
            {getProductEmoji(product.category)}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">{product.name}</h3>
            <span className="text-[10px] text-zinc-500">
              {CATEGORY_LABELS[product.category]} · {product.id}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-amber-500/10 px-2 py-1">
          <Star className="size-3 text-amber-400 fill-amber-400" />
          <span className="text-xs font-bold text-amber-400">{product.qualityScore}</span>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs text-zinc-400">
          <MapPin className="size-3 text-zinc-500" />
          {product.origin}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-zinc-400">
          <User className="size-3 text-zinc-500" />
          {product.farmName}
        </div>
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
            {ACTION_LABELS[product.currentStatus]}
          </span>
          <div className="flex items-center gap-1 text-[10px] text-zinc-500">
            <Shield className="size-3" />
            {product.certifications.length} chứng nhận
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-3">
        <span className="text-[10px] text-zinc-500">
          {product.totalTransactions} giao dịch
        </span>
        <span className="flex items-center gap-1 text-[10px] text-emerald-400">
          Xem chi tiết <ArrowRight className="size-3" />
        </span>
      </div>
    </button>
  );
}
