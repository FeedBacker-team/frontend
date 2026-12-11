'use client';

import React from 'react';
import { Input as InputPrimitive } from '@base-ui/react/input';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const inputVariants = cva(
  'flex w-full min-w-0 items-center gap-2 border bg-bg-default text-text-default outline-none transition-colors placeholder:text-text-disabled focus-visible:border-rust-600 disabled:cursor-not-allowed disabled:bg-bg-deep disabled:text-text-disabled disabled:placeholder:text-text-disabled',
  {
    variants: {
      state: {
        default: 'border-border-default',
        completed: 'border-border-default',
        error: 'border-system-alert',
      },
      size: {
        small: 'rounded-[6px] px-4 py-2.5 text-b3',
        medium: 'rounded-[6px] px-4 py-3 text-b3',
        large: 'rounded-[8px] px-4 py-3 text-b2',
      },
    },
    defaultVariants: {
      state: 'default',
      size: 'medium',
    },
  }
);

export interface InputProps
  extends
    Omit<React.ComponentPropsWithoutRef<'input'>, 'size'>,
    VariantProps<typeof inputVariants> {
  icon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, state, size = 'medium', icon, ...props }, ref) => {
    return (
      <div className="relative flex w-full items-center">
        <InputPrimitive
          ref={ref}
          data-slot="input"
          className={cn(
            inputVariants({ state, size }),
            icon && (size === 'large' ? 'pr-12' : 'pr-11'),
            className
          )}
          {...props}
        />
        {icon && (
          <span
            className={cn(
              'absolute right-4 flex shrink-0 items-center justify-center text-icon-default',
              size === 'large' ? 'size-6' : 'size-5'
            )}
          >
            {icon}
          </span>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';

export { Input, inputVariants };
