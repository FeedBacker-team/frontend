import { cva } from 'class-variance-authority';

// Chip.tsx는 'use client'라 서버 컴포넌트에서 chipVariants를 직접 호출할 수 없어 분리했습니다.
const chipVariants = cva(
  'inline-flex h-9 items-center justify-center gap-1 rounded-[8px] border px-3 text-c2 whitespace-nowrap shadow-[0_1px_1px_rgba(0,0,0,0.06)] transition-colors outline-none disabled:pointer-events-none',
  {
    variants: {
      state: {
        unchecked: 'border-gray-300 bg-bg-default text-text-default',
        checked: 'border-rust-600 bg-rust-50 text-rust-600',
        disabled: 'border-gray-300 bg-bg-deep text-text-disabled',
      },
    },
    defaultVariants: {
      state: 'unchecked',
    },
  }
);

type ChipState = 'unchecked' | 'checked' | 'disabled';

export { chipVariants };
export type { ChipState };
