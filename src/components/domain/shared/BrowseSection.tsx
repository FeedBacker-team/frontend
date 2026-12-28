'use client';

import type { ReactNode } from 'react';

import { Input } from '@/components/common/Input';
import { Pagination } from '@/components/common/Pagination';
import { Tag } from '@/components/common/Tag';
import { BrowseEmpty } from '@/components/domain/shared/BrowseEmpty';
import { cn } from '@/lib/utils';

type BrowseTag = {
  value: string;
  label: string;
};

type BrowseSortOption = {
  value: string;
  label: string;
};

type BrowseControlsProps = {
  title: string;
  headingLevel?: 1 | 2;
  description: string;
  action?: ReactNode;
  searchPlaceholder: string;
  keyword: string;
  onKeywordChange: (value: string) => void;
  onSearch: () => void;
  tags: readonly BrowseTag[];
  selectedTagValues: string[];
  onToggleTag: (value: string) => void;
  maxSelectedTags?: number;
};

type BrowseSectionProps = {
  onResetTags: () => void;
  resultCount: number;
  emptyTitle: string;
  sortOptions: readonly BrowseSortOption[];
  sortValue: string;
  onSortChange: (value: string) => void;
  children: ReactNode;
  page?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  isLoading?: boolean;
  isError?: boolean;
  className?: string;
} & (BrowseControlsProps | { header: ReactNode });

function BrowseControls({
  title,
  headingLevel = 2,
  description,
  action,
  searchPlaceholder,
  keyword,
  onKeywordChange,
  onSearch,
  tags,
  selectedTagValues,
  onToggleTag,
  maxSelectedTags = 5,
}: BrowseControlsProps) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  const atMaxTags = selectedTagValues.length >= maxSelectedTags;

  return (
    <div className="flex flex-col gap-7">
      <header className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <Heading className="text-t3 text-text-default">{title}</Heading>
          <p className="text-b2 text-text-sub">{description}</p>
        </div>
        {action}
      </header>

      <div className="flex flex-col gap-4 rounded-2xl bg-gray-50 p-5">
        <form
          className="w-100"
          onSubmit={(event) => {
            event.preventDefault();
            onSearch();
          }}
        >
          <Input
            size="large"
            placeholder={searchPlaceholder}
            value={keyword}
            onChange={(event) => onKeywordChange(event.target.value)}
            icon={
              <button
                type="submit"
                aria-label="검색"
                className="cursor-pointer"
              >
                <img src="/icons/search.svg" alt="" aria-hidden />
              </button>
            }
          />
        </form>
        <div className="flex items-end gap-3">
          <div className="flex min-w-0 flex-1 flex-wrap gap-2">
            {tags.map((tag) => {
              const selected = selectedTagValues.includes(tag.value);

              return (
                <Tag
                  key={tag.value}
                  value={tag.value}
                  label={tag.label}
                  selected={selected}
                  disabled={!selected && atMaxTags}
                  onClick={onToggleTag}
                />
              );
            })}
          </div>
          <p className="text-c1 shrink-0 text-text-sub">
            선택된 태그 {selectedTagValues.length} / {maxSelectedTags}
          </p>
        </div>
      </div>
    </div>
  );
}

function BrowseSection(props: BrowseSectionProps) {
  const {
    onResetTags,
    resultCount,
    emptyTitle,
    sortOptions,
    sortValue,
    onSortChange,
    children,
    page,
    totalPages,
    onPageChange,
    isLoading = false,
    isError = false,
    className,
  } = props;
  const showEmpty = !isLoading && !isError && resultCount === 0;
  const showPagination = !isLoading && !isError && resultCount > 0;

  return (
    <section className={cn('flex w-full min-w-0 flex-col gap-9', className)}>
      {'header' in props ? props.header : <BrowseControls {...props} />}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <p className="text-c1 text-text-default">
            검색 결과{' '}
            <span className="text-rust-600">{resultCount}건</span>
          </p>
          <div className="flex items-center gap-2">
            {sortOptions.map((option, index) => (
              <div key={option.value} className="flex items-center gap-2">
                {index > 0 ? (
                  <span className="text-c1 text-text-disabled" aria-hidden>
                    |
                  </span>
                ) : null}
                <button
                  type="button"
                  aria-pressed={sortValue === option.value}
                  onClick={() => onSortChange(option.value)}
                  className={`text-c1 cursor-pointer ${
                    sortValue === option.value
                      ? 'text-text-default'
                      : 'text-text-disabled'
                  }`}
                >
                  {option.label}
                </button>
              </div>
            ))}
          </div>
        </div>

        {showEmpty ? (
          <BrowseEmpty title={emptyTitle} onResetTags={onResetTags} />
        ) : (
          children
        )}

        {showPagination &&
        page !== undefined &&
        totalPages !== undefined &&
        onPageChange ? (
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={onPageChange}
          />
        ) : null}
      </div>
    </section>
  );
}

export { BrowseSection };
export type { BrowseSectionProps, BrowseTag, BrowseSortOption };
