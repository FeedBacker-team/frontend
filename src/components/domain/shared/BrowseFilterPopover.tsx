'use client';

import { useState } from 'react';
import { Popover } from '@base-ui/react/popover';

import { Button, buttonVariants } from '@/components/common/Button';
import { cn } from '@/lib/utils';

type BrowseFilterPopoverProps<Value extends string> = {
  groups: readonly { label: string; values: readonly Value[] }[];
  getLabel: (value: Value) => string;
  selected: readonly Value[];
  onApply: (values: Value[]) => void;
  applyLabel: string;
  maxSelected?: number;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
};

function BrowseFilterPopover<Value extends string>({
  groups,
  getLabel,
  selected,
  onApply,
  applyLabel,
  maxSelected,
  isLoading = false,
  isError = false,
  onRetry,
}: BrowseFilterPopoverProps<Value>) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Value[]>([]);
  const availableValues = new Set(groups.flatMap(({ values }) => values));
  const applicableDraft = draft.filter((value) => availableValues.has(value));

  function toggle(value: Value) {
    setDraft((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : maxSelected === undefined || current.length < maxSelected
          ? [...current, value]
          : current
    );
  }

  return (
    <Popover.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) setDraft([...selected]);
        setOpen(nextOpen);
      }}
    >
      <Popover.Trigger
        className={cn(
          buttonVariants({ variant: 'outline', size: 'medium' }),
          'rounded-lg px-3 font-medium',
          selected.length || open ? 'border-rust-600' : 'border-border-disabled'
        )}
      >
        <span
          aria-hidden
          className="size-5 shrink-0 bg-current mask-[url(/icons/filter.svg)] mask-center mask-contain mask-no-repeat"
        />
        <span>
          필터
          {selected.length > 0 && (
            <span className="ml-1 text-rust-600">{selected.length}</span>
          )}
        </span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          align="end"
          sideOffset={12}
          collisionAvoidance={{
            side: 'none',
            align: 'none',
            fallbackAxisSide: 'none',
          }}
          className="z-50"
        >
          <Popover.Popup
            aria-label="태그 필터"
            className="flex w-105 max-w-[calc(100vw-2rem)] flex-col gap-8 rounded-xl border border-border-disabled bg-bg-default p-5 shadow-[0_1px_1px_#0000000f] outline-none"
          >
            {isLoading && <p role="status">태그를 불러오는 중이에요.</p>}
            {isError && (
              <div className="flex items-center justify-between gap-3">
                <p role="status">태그를 불러오지 못했어요.</p>
                <Button
                  type="button"
                  size="small"
                  variant="outline"
                  onClick={onRetry}
                >
                  다시 시도
                </Button>
              </div>
            )}
            {!isLoading && !isError && groups.length === 0 && (
              <p role="status">선택할 수 있는 태그가 없어요.</p>
            )}
            {!isLoading && !isError && groups.map(({ label, values }) => (
              <fieldset key={label} className="min-w-0">
                <legend className="text-c1 mb-3 text-text-default">{label}</legend>
                {values.length === 0 && (
                  <p className="text-b3 text-text-info">선택할 수 있는 태그가 없어요.</p>
                )}
                <div className="flex flex-wrap gap-2">
                  {values.map((value) => {
                    const checked = draft.includes(value);

                    return (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={checked}
                        disabled={
                          !checked && maxSelected !== undefined && draft.length >= maxSelected
                        }
                        className={`text-c2 h-9 cursor-pointer rounded-lg border px-3 shadow-[0_1px_1px_#0000000f] focus-visible:outline-2 focus-visible:outline-rust-600 disabled:cursor-not-allowed disabled:text-text-disabled ${
                          checked
                            ? 'border-rust-600 bg-rust-50 text-rust-600'
                            : 'border-border-disabled text-text-default'
                        }`}
                        onClick={() => toggle(value)}
                      >
                        {getLabel(value)}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}
            <div className="flex shrink-0 gap-3 border-t border-divider-default pt-3">
              <Button
                type="button"
                size="medium"
                variant="outline"
                className="border-transparent"
                disabled={draft.length === 0}
                onClick={() => setDraft([])}
              >
                초기화
              </Button>
              <Button
                type="button"
                size="medium"
                className="flex-1 rounded-lg font-medium"
                disabled={applicableDraft.length === 0 || isLoading || isError}
                onClick={() => {
                  onApply(applicableDraft);
                  setOpen(false);
                }}
              >
                {applyLabel}
              </Button>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

export { BrowseFilterPopover };
