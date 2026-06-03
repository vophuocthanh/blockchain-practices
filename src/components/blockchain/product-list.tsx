'use client';

import type { Product } from '@/types/blockchain';
import { ProductCard } from './product-card';

interface ProductListProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

const EMPTY_MESSAGE = (
  <div className="flex flex-col items-center justify-center py-16 text-zinc-500">
    <div className="mb-3 flex size-16 items-center justify-center rounded-full bg-zinc-800/50 text-3xl">
      📦
    </div>
    <p className="text-sm font-medium">Không tìm thấy sản phẩm nào</p>
  </div>
);

export function ProductList({ products, onSelectProduct }: ProductListProps) {
  if (products.length === 0) return EMPTY_MESSAGE;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} onClick={onSelectProduct} />
      ))}
    </div>
  );
}
