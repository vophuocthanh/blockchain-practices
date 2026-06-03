'use client';

import type { Block } from '@/types/blockchain';
import { BlockCard } from './block-card';

interface BlockListProps {
  blocks: Block[];
  onSelectBlock: (block: Block) => void;
}

const EMPTY_MESSAGE = (
  <div className="flex flex-col items-center justify-center py-16 text-zinc-500">
    <div className="mb-3 flex size-16 items-center justify-center rounded-full bg-zinc-800/50">
      <svg
        className="size-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
        />
      </svg>
    </div>
    <p className="text-sm font-medium">Không tìm thấy khối nào</p>
  </div>
);

export function BlockList({ blocks, onSelectBlock }: BlockListProps) {
  if (blocks.length === 0) return EMPTY_MESSAGE;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {blocks.map((block) => (
        <BlockCard key={block.index} block={block} onClick={onSelectBlock} />
      ))}
    </div>
  );
}
